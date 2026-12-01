import { useCallback, useEffect, useRef, useState } from "react"
import { judgeOffThread } from "@/app/labs/secret-messages/attack-client"
import type { Judgement } from "@/app/labs/secret-messages/judge"
import { useTranslationRequest } from "@/app/labs/shared/use-translation-request"
import { localDay } from "@/app/lib/learner-record"
import { markLabCompleted, recordLabEvents } from "@/app/lib/progress"
import { translate } from "@/app/translator/client"
import { askHint } from "@/app/translator/hint-client"
import { firstEra } from "@/labs/secret-messages"
import type { Rule } from "@/labs/secret-messages/rule"
import { noteFinished, noteLearnerEvents } from "./learner-events"
import { loadRun, savedKey, saveTrail } from "./saved"
import { fromExamples, fromWords } from "./settle"
import {
    activeCard,
    appendCard,
    latestEra,
    latestSteps,
    type NoteCard,
    type NoteTrail,
    reviseCard
} from "./trail"
import { blankWriting, message, spoken, type Writing } from "./writing"

export type Judged = Extract<Judgement, { kind: "judged" }>
/** Snag's result for each try, by the try's place on the trail. */
export type Results = Readonly<Record<number, Judged>>

const fresh: NoteTrail = [{ kind: "note", writing: blankWriting }]

export function useNoteTrail() {
    const [saved, setTrail] = useState<NoteTrail>()
    const runId = useRef("")
    const [results, setResults] = useState<Results>({})
    // A try the engine refuses (say, too few random letters) says why instead of waiting.
    const [refused, setRefused] = useState<Readonly<Record<number, string>>>({})
    const asked = useRef(new Set<number>())
    const { run, cancel } = useTranslationRequest()
    // Nothing is written until the saved trail has been read, so it is never overwritten.
    useEffect(() => {
        const stored = loadRun()
        // Some demo phones serve over HTTP, where randomUUID is unavailable.
        runId.current =
            stored?.runId || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-")
        setTrail(stored?.trail ?? fresh)
    }, [])
    useEffect(() => {
        if (saved) saveTrail(saved, runId.current)
    }, [saved])
    useEffect(() => {
        if (!saved) return
        const day = localDay(new Date())
        recordLabEvents([
            ...noteLearnerEvents(saved, results, runId.current, day),
            ...noteFinished(saved, runId.current, day)
        ])
    }, [saved, results])

    const trail = saved ?? fresh
    const current = saved ? activeCard(saved) : undefined

    useEffect(() => {
        if (current?.kind !== "reading") return
        const { writing } = current
        void run((signal) => translate("secret-messages", spoken(writing), signal)).then(
            (result) => {
                if (!result) return
                setTrail((previous) =>
                    previous && activeCard(previous) === current
                        ? reviseCard(previous, fromWords(previous, writing, result))
                        : previous
                )
            }
        )
    }, [current, run])

    const pendingHint =
        current?.kind === "unreadable" && current.help?.kind === "pending"
            ? current.writing.sentence.trim()
            : undefined
    useEffect(() => {
        if (pendingHint === undefined || current?.kind !== "unreadable") return
        const controller = new AbortController()
        void askHint("secret-messages", pendingHint, controller.signal).then((help) => {
            if (controller.signal.aborted) return
            setTrail((previous) =>
                previous && current && activeCard(previous) === current
                    ? reviseCard(previous, { ...current, help })
                    : previous
            )
        })
        return () => controller.abort()
    }, [pendingHint, current])

    // Every try is judged off the main thread, oldest first, including after a reload.
    useEffect(() => {
        if (!saved) return
        saved.forEach((card, at) => {
            if ((card.kind !== "attack" && card.kind !== "retry") || asked.current.has(at)) return
            asked.current.add(at)
            void judgeOffThread({
                text: message.text,
                rule: card.rule,
                era: card.era,
                seed: 0,
                every: card.kind === "retry"
            }).then((judged) => {
                if (judged.kind === "judged") setResults((before) => ({ ...before, [at]: judged }))
                else setRefused((before) => ({ ...before, [at]: judged.reason }))
            })
        })
    }, [saved])

    const append = useCallback(
        (card: NoteCard) =>
            setTrail((previous) =>
                previous && activeCard(previous) === current ? appendCard(previous, card) : previous
            ),
        [current]
    )
    const revise = useCallback(
        (card: NoteCard) =>
            setTrail((previous) =>
                previous && activeCard(previous) === current ? reviseCard(previous, card) : previous
            ),
        [current]
    )

    const steps = latestSteps(trail)
    return {
        trail,
        results,
        refused,
        ready: !!saved,
        append,
        revise,
        stop: () => {
            cancel()
            if (current?.kind === "reading")
                revise({ ...current, kind: "unreadable", reason: { kind: "unavailable" } })
        },
        read: (writing: Writing) =>
            append({ kind: "reading", writing: { ...writing, way: "words" } }),
        check: (writing: Writing) => append(fromExamples(trail, { ...writing, way: "hand" })),
        attack: (rule: Rule, era: number = firstEra) => append({ kind: "attack", rule, era }),
        retry: (rule: Rule) => append({ kind: "retry", rule, era: latestEra(trail) ?? firstEra }),
        change: (writing = steps?.writing ?? blankWriting) => append({ kind: "change", writing }),
        history: () =>
            steps && append({ kind: "history", writing: steps.writing, rule: steps.rule }),
        finish: () => {
            recordLabEvents(noteFinished(trail, runId.current, localDay(new Date())))
            markLabCompleted("telegram")
            try {
                window.localStorage.removeItem(savedKey)
            } catch {
                // Nothing to clear.
            }
        }
    }
}

export type NoteActions = ReturnType<typeof useNoteTrail>
