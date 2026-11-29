/**
 * Reads the invention back from the device. Nothing saved is trusted: every rule
 * goes through the engine's constructor again, and drafts made with the old
 * workbench are turned into rules.
 */
import {
    alphabet,
    type CipherStep,
    createRule,
    detailQuestions,
    type Rule,
    ruleFromSteps
} from "@/labs/secret-messages"
import { blankDraft, type InventDraft, type Sent, type Shown, type Via } from "./invent-state"

const record = (value: unknown): Record<string, unknown> =>
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}
const text = (value: unknown): string => (typeof value === "string" ? value : "")

export function restoreRule(saved: unknown, letters: number): Rule | undefined {
    const made = createRule(saved, { letters })
    return made.kind === "valid" ? made.rule : undefined
}

/** The old workbench saved swapped pairs; the engine's steps take a whole alphabet. */
function oldStep(saved: unknown): CipherStep {
    const step = record(saved)
    if (step.kind !== "substitution") return step as CipherStep
    const mapping = [...alphabet]
    for (const [a, b] of step.pairs as [string, string][]) {
        mapping[alphabet.indexOf(a)] = b
        mapping[alphabet.indexOf(b)] = a
    }
    return { kind: "substitution", mapping: mapping.join("") }
}

/** A draft made from the old blocks, or nothing when it no longer makes a valid rule. */
export function ruleFromOldSteps(saved: unknown, letters: number): Rule | undefined {
    if (!Array.isArray(saved) || saved.length === 0) return
    try {
        return restoreRule(ruleFromSteps(saved.map(oldStep)), letters)
    } catch {
        return
    }
}

function restoreVia(saved: unknown): Via {
    const via = record(saved)
    if (via.kind === "words") return { kind: "words", said: text(via.said) }
    return { kind: via.kind === "hand" ? "hand" : "edited" }
}

function restoreAnswers(saved: unknown): InventDraft["answers"] {
    if (!Array.isArray(saved)) return []
    return saved
        .map(record)
        .filter(({ detail }) => Object.hasOwn(detailQuestions, text(detail)))
        .map(({ detail, text: said }) => ({
            detail: detail as InventDraft["answers"][number]["detail"],
            text: text(said)
        }))
}

function restoreShown(saved: unknown, letters: number): Shown {
    const shown = record(saved)
    if (shown.kind === "chosen") {
        const rule = restoreRule(shown.rule, letters)
        const unseen = Array.isArray(shown.unseen) ? shown.unseen.map(text) : []
        if (rule) return { kind: "chosen", via: restoreVia(shown.via), rule, unseen }
    }
    if (shown.kind === "choosing" && Array.isArray(shown.rules)) {
        const rules = shown.rules.flatMap((rule) => restoreRule(rule, letters) ?? [])
        if (rules.length > 1) return { kind: "choosing", via: restoreVia(shown.via), rules }
    }
    // A question or a refusal belonged to a request that is over.
    return { kind: "asking" }
}

/** `saved` is a stored Telegram draft: `{ invent }`, or `{ steps }` from before. */
export function restoreInvent(saved: unknown, letters: number): InventDraft {
    const { invent, steps } = record(saved)
    if (!invent) {
        const rule = ruleFromOldSteps(steps, letters)
        return rule
            ? {
                  ...blankDraft,
                  shown: { kind: "chosen", via: { kind: "edited" }, rule, unseen: [] }
              }
            : blankDraft
    }
    const draft = record(invent)
    const words = draft.words
    return {
        way: draft.way === "hand" ? "hand" : "words",
        sentence: text(draft.sentence),
        answers: restoreAnswers(draft.answers),
        words: Number.isSafeInteger(words) ? (words as number) : blankDraft.words,
        example: text(draft.example),
        shown: restoreShown(draft.shown, letters)
    }
}

export function restoreSent(saved: unknown, letters: number): Sent | undefined {
    const sent = record(saved)
    const rule = restoreRule(sent.rule, letters)
    if (rule) return { rule, messageText: text(sent.messageText), attack: text(sent.attack) }
}
