import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslationRequest } from "@/app/labs/shared/use-translation-request"
import { localDay } from "@/app/lib/learner-record"
import { markLabCompleted, recordLabEvents } from "@/app/lib/progress"
import { type TranslateResult, translate } from "@/app/translator/client"
import { noHint } from "@/app/translator/hint"
import { askHint } from "@/app/translator/hint-client"
import { arsenal, createInvention, firstEra, type RankRule } from "@/labs/ranking-web"
import { searchLearnerEvents } from "./learner-events"
import {
    acceptedRules,
    activeCard,
    appendCard,
    reviseCard,
    type SearchCard,
    type SearchTrail,
    type SearchWriting,
    seenCaseIds
} from "./trail"

const STORAGE_KEY = "reframe:ranking-web:trail"
const RUN_KEY = "reframe:ranking-web:run"

function emptyTrail(): SearchTrail {
    return [{ kind: "problem", writing: { way: "words", text: "" } }]
}

function loadSavedTrail(): { trail: SearchTrail; runId: string } {
    if (typeof window === "undefined") return { trail: emptyTrail(), runId: "ssr" }
    try {
        const rawRun = window.sessionStorage.getItem(RUN_KEY)
        const runId = rawRun || crypto.randomUUID()
        if (!rawRun) window.sessionStorage.setItem(RUN_KEY, runId)
        const raw = window.sessionStorage.getItem(STORAGE_KEY)
        if (!raw) return { trail: emptyTrail(), runId }
        const parsed = JSON.parse(raw) as SearchTrail
        if (Array.isArray(parsed) && parsed[0]?.kind === "problem") {
            return { trail: parsed as unknown as SearchTrail, runId }
        }
    } catch {
        // Ignore blocked sessionStorage cleanly.
    }
    return { trail: emptyTrail(), runId: "local" }
}

function cardFromResult(
    result: TranslateResult<"ranking-web">,
    writing: SearchWriting
): SearchCard {
    if (result.kind === "readings") {
        const [first, second, ...rest] = result.readings
        if (first && second) return { kind: "compare", writing, rules: [first, second, ...rest] }
        if (first) return { kind: "read-back", writing, rule: first }
    }
    if (result.kind === "needs-detail") {
        return { kind: "detail", writing, detail: result.detail }
    }
    const reason =
        result.kind === "unavailable"
            ? result.reason
            : result.kind === "named-method"
              ? "named-method"
              : "unsupported"
    return {
        kind: "could-not-read",
        writing,
        reason,
        sentence: writing.text.trim(),
        help: reason === "unsupported" ? { kind: "pending" } : undefined
    }
}

export function useSearchTrail() {
    const [saved, setSaved] = useState<SearchTrail>(emptyTrail)
    const [ready, setReady] = useState(false)
    const runIdRef = useRef<string>("ssr")
    const previousRef = useRef<SearchTrail | undefined>(undefined)
    const { run } = useTranslationRequest()
    const current = activeCard(saved)

    useEffect(() => {
        const loaded = loadSavedTrail()
        runIdRef.current = loaded.runId
        previousRef.current = loaded.trail
        setSaved(loaded.trail)
        setReady(true)
    }, [])

    useEffect(() => {
        if (!ready) return
        try {
            window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
        } catch {
            // Ignore private-mode storage errors.
        }
        const events = searchLearnerEvents(
            previousRef.current,
            saved,
            runIdRef.current,
            localDay(new Date())
        )
        previousRef.current = saved
        if (events.length) recordLabEvents(events)
        if (activeCard(saved).kind === "real-world") markLabCompleted("ranking-web")
    }, [saved, ready])

    useEffect(() => {
        if (current.kind !== "reading") return
        const { writing } = current
        void run((signal) => translate("ranking-web", writing.text, signal)).then((result) => {
            if (!result) return
            const nextCard = cardFromResult(result, writing)
            setSaved((prev) => (activeCard(prev) === current ? reviseCard(prev, nextCard) : prev))
        })
    }, [current, run])

    const pendingHint =
        current.kind === "could-not-read" && current.help?.kind === "pending"
            ? current.sentence
            : undefined

    useEffect(() => {
        if (pendingHint === undefined) return
        if (pendingHint.trim() === "") {
            setSaved((prev) => {
                const card = activeCard(prev)
                return card.kind === "could-not-read" && card.help?.kind === "pending"
                    ? reviseCard(prev, { ...card, help: noHint })
                    : prev
            })
            return
        }
        const controller = new AbortController()
        void askHint("ranking-web", pendingHint, controller.signal).then((help) => {
            if (controller.signal.aborted) return
            setSaved((prev) => {
                const card = activeCard(prev)
                return card.kind === "could-not-read" &&
                    card.sentence === pendingHint &&
                    card.help?.kind === "pending"
                    ? reviseCard(prev, { ...card, help })
                    : prev
            })
        })
        return () => controller.abort()
    }, [pendingHint])

    const append = useCallback(
        (card: SearchCard) =>
            setSaved((prev) => (activeCard(prev) === current ? appendCard(prev, card) : prev)),
        [current]
    )
    const revise = useCallback(
        (card: SearchCard) =>
            setSaved((prev) => (activeCard(prev) === current ? reviseCard(prev, card) : prev)),
        [current]
    )

    const priorCases = seenCaseIds(saved)
    const { latest } = acceptedRules(saved)

    const testRule = (rule: RankRule) => {
        const inv = createInvention(rule)
        const outcome = arsenal.attack(inv, firstEra)
        if (outcome.kind === "survived") {
            append({ kind: "held", rule, priorCases })
            return
        }
        const fixedEarlier =
            priorCases.includes("spam-ring") && outcome.evidence.kind === "closed-loop"
        append({
            kind: "attack",
            caseId: outcome.evidence.kind,
            fixedEarlier,
            rule,
            priorCases
        })
    }

    const change = () =>
        append({
            kind: "change",
            writing: latest?.writing ?? { way: "words", text: "" }
        })

    const reveal = () => {
        if (latest) append({ kind: "reveal", writing: latest.writing, rule: latest.rule })
    }

    const realWorld = () => {
        if (latest) append({ kind: "real-world", writing: latest.writing, rule: latest.rule })
    }

    const restart = () => {
        const freshId = typeof crypto !== "undefined" ? crypto.randomUUID() : "local"
        runIdRef.current = freshId
        try {
            window.sessionStorage.setItem(RUN_KEY, freshId)
        } catch {
            // Ignore blocked storage.
        }
        previousRef.current = undefined
        setSaved(emptyTrail())
    }

    return { trail: saved, ready, append, revise, testRule, change, reveal, realWorld, restart }
}
