/**
 * What the invent screen is showing, as plain data. Every transition is a pure
 * function, so the screen only draws the result.
 */
import type { TranslateResult } from "@/app/translator/client"
import type { NotACipher } from "@/engine/translation"
import {
    ALL_WORDS,
    behaviorOf,
    createInvention,
    describeQrRule,
    type Example,
    encodeWord,
    exampleMessages,
    formatBits,
    inferQrFromExamples,
    mergeQrReadings,
    type QrDetailKey,
    type QrRule,
    qrDetailQuestions,
    type Word4
} from "@/labs/torn-qr"

/** How the learner got to a rule. The reveal shows their own words when they typed them. */
export type Via =
    | { readonly kind: "words"; readonly said: string }
    | { readonly kind: "hand" }
    | { readonly kind: "edited" }

export type Notice =
    | { readonly kind: "needs-detail"; readonly detail: QrDetailKey }
    | { readonly kind: "named-method" }
    | { readonly kind: "not-a-cipher"; readonly what: NotACipher }
    | { readonly kind: "unsupported" }
    | { readonly kind: "unavailable" }
    /** What was written by hand doesn't settle on a rule yet. */
    | { readonly kind: "example"; readonly reason: string }

export type Shown =
    | { readonly kind: "asking"; readonly notice?: Notice }
    | { readonly kind: "choosing"; readonly via: Via; readonly rules: readonly QrRule[] }
    | { readonly kind: "chosen"; readonly via: Via; readonly rule: QrRule }

export type Answer = { readonly detail: QrDetailKey; readonly text: string }

export type InventDraft = {
    readonly way: "words" | "hand"
    readonly sentence: string
    readonly answers: readonly Answer[]
    /** Messages already written out by hand. */
    readonly examples: readonly Example[]
    /** What is being typed for the next message. */
    readonly entry: string
    readonly shown: Shown
}

export const sentenceLimit = 400

export const blankDraft: InventDraft = {
    way: "words",
    sentence: "",
    answers: [],
    examples: [],
    entry: "",
    shown: { kind: "asking" }
}

/** The first message not written out yet, or nothing once all 16 are. */
export function askedMessage({ examples }: InventDraft): string | undefined {
    return exampleMessages.find((m) => !examples.some((example) => example.message === m))
}

/** The sentence plus the answers to the engine's questions, as the translator reads it. */
export function spokenRule({ sentence, answers }: InventDraft): string {
    const added = answers.map(({ detail, text }) => `${qrDetailQuestions[detail]} ${text}`)
    return [sentence.trim(), ...added].join(" ").slice(0, sentenceLimit)
}

export function writeSentence(draft: InventDraft, sentence: string): InventDraft {
    // Answers belong to the sentence they were asked about.
    return { ...draft, sentence, answers: [] }
}

export function answerDetail(draft: InventDraft, detail: QrDetailKey, text: string): InventDraft {
    const others = draft.answers.filter((answer) => answer.detail !== detail)
    return { ...draft, answers: [...others, { detail, text: text.trim() }] }
}

/** One rule is shown straight away; two or more wait for the learner to pick. */
function showRules(rules: readonly QrRule[], via: Via): Shown {
    const distinct = mergeQrReadings(rules).map(({ rule }) => rule)
    const [only, second] = distinct
    if (!only) return { kind: "asking", notice: { kind: "unsupported" } }
    return second ? { kind: "choosing", via, rules: distinct } : { kind: "chosen", via, rule: only }
}

export function afterTranslation(
    draft: InventDraft,
    result: TranslateResult<"torn-qr">
): InventDraft {
    const ask = (notice: Notice): InventDraft => ({ ...draft, shown: { kind: "asking", notice } })
    switch (result.kind) {
        case "readings":
            return {
                ...draft,
                shown: showRules(result.readings, { kind: "words", said: draft.sentence })
            }
        case "unavailable":
            // The sentence stays; the by-hand way needs nothing but this phone.
            return { ...ask({ kind: "unavailable" }), way: "hand" }
        default:
            return ask(result)
    }
}

/** Adds what was typed for the asked message and reads everything written so far. */
export function writeExample(draft: InventDraft): InventDraft {
    const message = askedMessage(draft)
    if (!message || !draft.entry.trim()) return draft
    const examples = [...draft.examples, { message, sent: draft.entry.replace(/\s/g, "") }]
    const found = inferQrFromExamples(examples)
    const ask = (reason: string): Shown => ({
        kind: "asking",
        notice: { kind: "example", reason }
    })
    // A version that can't belong with the others stays in the box to be fixed.
    if (found.kind === "mismatch") return { ...draft, shown: ask(found.reason) }
    const shown =
        found.kind === "readings" ? showRules(found.readings, { kind: "hand" }) : ask(found.reason)
    return { ...draft, examples, entry: "", shown }
}

export function removeExample(draft: InventDraft, message: string): InventDraft {
    const examples = draft.examples.filter((example) => example.message !== message)
    return { ...draft, examples, shown: { kind: "asking" } }
}

/** Goes back to writing by hand, to settle a tie or show that a reading was wrong. */
export function writeAnother(draft: InventDraft): InventDraft {
    return { ...draft, way: "hand", shown: { kind: "asking" } }
}

export function choose(draft: InventDraft, rule: QrRule): InventDraft {
    if (draft.shown.kind !== "choosing") return draft
    return { ...draft, shown: { kind: "chosen", via: draft.shown.via, rule } }
}

export function edited(draft: InventDraft, rule: QrRule): InventDraft {
    return { ...draft, shown: { kind: "chosen", via: { kind: "edited" }, rule } }
}

/** What stands for "yours" beside history's version: their words, or their steps. */
export function yourRows(draft: InventDraft): readonly string[] {
    if (draft.shown.kind !== "chosen") return []
    const { via, rule } = draft.shown
    if (via.kind !== "words") return describeQrRule(rule)
    const answers = draft.answers.map(({ text }) => text)
    return [`“${via.said.trim()}”`, ...answers.map((text) => `Added: ${text}`)]
}

/**
 * The message to compare readings on: the learner's own if it already tells them
 * apart, otherwise the first one that tells apart as many as any message can.
 */
export function tellingWord(rules: readonly QrRule[], preferred: Word4): Word4 {
    const apart = (word: Word4) =>
        new Set(rules.map((rule) => formatBits(encodeWord(word, rule)))).size
    return [preferred, ...ALL_WORDS].reduce((best, word) =>
        apart(word) > apart(best) ? word : best
    )
}

/** Why the rule can't be sent yet, in words, or nothing when it can. */
export function sendBlocker(draft: InventDraft, lastSent?: QrRule): string | undefined {
    const { shown } = draft
    if (shown.kind === "choosing") return "Pick the one you meant first."
    if (shown.kind === "asking") return "Say what you’ll send first."
    if (shown.via.kind === "words" && shown.via.said !== draft.sentence) {
        return "You changed your words. Press “Read it back” first."
    }
    const made = createInvention(shown.rule)
    // The reading itself shows which two messages collide.
    if (made.kind === "invalid") return "Your friend can’t tell some of your messages apart."
    if (lastSent && behaviorOf(lastSent) === behaviorOf(shown.rule)) {
        return "That works the same way as before."
    }
}
