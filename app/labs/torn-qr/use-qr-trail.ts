import { useNavigate } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { labProgress } from "@/app/lib/lab-progress"
import { localDay } from "@/app/lib/learner-record"
import { loadProgress, markLabCompleted, recordLabEvents } from "@/app/lib/progress"
import type { TranslateResult } from "@/app/translator/client"
import { behaviorOf, describeQrRule, friendCheck, type QrRule } from "@/labs/torn-qr"
import { sampleMessage, smudgeKey } from "@/labs/torn-qr/smudge"
import type { Draft } from "./draft"
import { inventor } from "./ending"
import { rerun } from "./script"
import {
    type Authored,
    type Card,
    earlierAuthors,
    firstCard,
    type Input,
    type SearchResult
} from "./trail"
import { emptySession, type QrSession, readQrSession, storageKey } from "./trail-storage"

const labId = "torn-qr"

function resume(): QrSession {
    try {
        const saved = localStorage.getItem(storageKey)
        const trail = saved && readQrSession(JSON.parse(saved))
        if (trail) return trail
    } catch {
        // A damaged save, or disabled storage, still opens the lab.
    }
    const legacy = loadProgress().tornQr
    return {
        id: crypto.randomUUID(),
        cards: [
            {
                ...firstCard,
                kind: "opening",
                sentence: legacy?.invent.sentence ?? "",
                rule: legacy?.sent
            }
        ]
    }
}

export function useQrTrail() {
    const navigate = useNavigate()
    const [session, setSession] = useState(emptySession)
    useEffect(() => setSession(resume()), [])
    useEffect(() => {
        if (!session.id) return
        try {
            localStorage.setItem(storageKey, JSON.stringify(session))
        } catch {
            // The current trail remains available for the rest of the visit.
        }
    }, [session])

    const { cards, id } = session
    const current = cards.at(-1) ?? cards[0]
    const step = cards.length
    const earlier = earlierAuthors(cards)
    const previous = earlier.at(-1)
    const progress = () => labProgress({ labId, runId: id, step, day: localDay(new Date()) })

    const append = (card: Card) =>
        setSession((before) =>
            before.cards.length === step ? { ...before, cards: [...before.cards, card] } : before
        )
    const revise = (update: (card: Card) => Card) =>
        setSession((before) => {
            if (before.cards.length !== step) return before
            const next = update(before.cards.at(-1) ?? before.cards[0])
            if (step === 1) return { ...before, cards: [next] }
            const [first, ...past] = before.cards
            return { ...before, cards: [first, ...past.slice(0, -1), next] }
        })

    const input: Input =
        "sentence" in current
            ? { sentence: current.sentence, rule: current.rule }
            : { sentence: previous?.sentence ?? "", rule: previous?.rule }

    const accept = (author: Authored) => {
        const check = friendCheck(author.rule)
        if (check.kind === "collision") {
            append({ kind: "stuck", problem: check, sentence: author.sentence, rule: author.rule })
            return
        }
        if (previous && behaviorOf(previous.rule) === behaviorOf(author.rule)) {
            append({
                kind: "stuck",
                problem: { kind: "same" },
                sentence: author.sentence,
                rule: author.rule
            })
            return
        }
        const events = progress()
        recordLabEvents([previous ? events.changedMethod() : events.wroteMethod()])
        append({ kind: "run", author, spots: [], saved: [] })
    }
    const wordActions = {
        edit: (sentence: string) =>
            revise((card) => ("sentence" in card ? { ...card, sentence } : card)),
        hand: () => append({ kind: "hand", ...input }),
        words: () => append({ kind: "words", ...input }),
        read: (sentence: string, result: TranslateResult<"torn-qr">) => {
            if (result.kind !== "readings") {
                append({ kind: "stuck", problem: result, ...input, sentence })
                return
            }
            const [rule, ...more] = result.readings
            if (more.length) append({ kind: "choices", ...input, sentence, rules: result.readings })
            else if (rule) accept({ rule, sentence, via: "words" })
        },
        accept
    }
    const scratch = (spot: number) =>
        revise((card) =>
            card.kind === "run"
                ? {
                      ...card,
                      spots: card.spots.includes(spot)
                          ? card.spots.filter((i) => i !== spot)
                          : [...card.spots, spot].sort((a, b) => a - b)
                  }
                : card
        )
    const keep = () =>
        revise((card) => {
            if (card.kind !== "run" || !card.spots.length) return card
            const example = { message: sampleMessage, spots: card.spots }
            return card.saved.some((saved) => smudgeKey(saved) === smudgeKey(example))
                ? card
                : { ...card, saved: [...card.saved, example] }
        })
    const search = (author: Authored) => append({ kind: "search", author })
    const found = (author: Authored, result: SearchResult) => {
        const events = progress()
        recordLabEvents([
            result.kind === "held"
                ? events.methodHeld()
                : events.snagBroke(rerun.spots(result.example.spots))
        ])
        if (result.kind === "broken" && result.example.spots.length === 2)
            recordLabEvents([events.methodHeld()])
        append({ kind: "snag", author, result })
    }
    const reveal = (author: Authored) => {
        recordLabEvents([progress().metInventor(inventor)])
        append({ kind: "history", author })
    }
    const finish = (author: Authored) => {
        const summary = (value: Authored) =>
            value.via === "words" ? value.sentence : describeQrRule(value.rule).join(" ")
        recordLabEvents([
            progress().finished({
                inventor,
                firstSentence: summary(earlier[0] ?? author),
                finalSentence: summary(author)
            })
        ])
        markLabCompleted(labId)
        try {
            localStorage.removeItem(storageKey)
        } catch {
            // The link back to the questions still works with storage disabled.
        }
        void navigate({ to: "/" })
    }
    return {
        ready: !!id,
        cards,
        wordActions,
        editHand: (draft: Draft) =>
            revise((card) => (card.kind === "hand" ? { ...card, draft } : card)),
        scratch,
        keep,
        search,
        found,
        reveal,
        finish,
        handAccept: (rule: QrRule) =>
            accept({ rule, sentence: input.sentence.trim().slice(0, 400), via: "hand" }),
        rerun: (author: Authored) => append({ kind: "rerun", author }),
        life: (author: Authored) => append({ kind: "life", author }),
        change: (author: Authored) =>
            append({
                kind: author.via === "hand" ? "hand" : "words",
                sentence: author.sentence,
                rule: author.rule
            }),
        runCount: earlier.length
    }
}
