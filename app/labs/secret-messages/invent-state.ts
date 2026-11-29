/**
 * What the invent screen is showing, as plain data that can be saved on the device.
 * Every transition is a pure function, so the screen only draws the result.
 */
import type { TranslateResult } from "@/app/translator/client"
import type { NotACipher } from "@/engine/translation"
import {
    createInventionFromRule,
    type DetailKey,
    describeRule,
    detailQuestions,
    type Inference,
    type Message,
    type MessageResult,
    mergeReadings,
    type Rule
} from "@/labs/secret-messages"

/** How the learner got to a rule. The reveal shows their own words when they typed them. */
export type Via =
    | { readonly kind: "words"; readonly said: string }
    | { readonly kind: "hand" }
    | { readonly kind: "edited" }

export type Notice =
    | { readonly kind: "needs-detail"; readonly detail: DetailKey }
    | { readonly kind: "named-method" }
    | { readonly kind: "not-a-cipher"; readonly what: NotACipher }
    | { readonly kind: "unsupported" }
    | { readonly kind: "unavailable" }
    /** The example worked by hand doesn't yet settle on a rule. */
    | { readonly kind: "example"; readonly reason: string }

export type Shown =
    | { readonly kind: "asking"; readonly notice?: Notice }
    | { readonly kind: "choosing"; readonly via: Via; readonly rules: readonly Rule[] }
    | {
          readonly kind: "chosen"
          readonly via: Via
          readonly rule: Rule
          /** Letters a hand-worked example never showed. */
          readonly unseen: readonly string[]
      }

export type Answer = { readonly detail: DetailKey; readonly text: string }

export type InventDraft = {
    readonly way: "words" | "hand"
    readonly sentence: string
    readonly answers: readonly Answer[]
    /** How many opening words the learner is asked to scramble, and their version. */
    readonly words: number
    readonly example: string
    readonly shown: Shown
}

export const sentenceLimit = 400
const firstWords = 3

export const blankDraft: InventDraft = {
    way: "words",
    sentence: "",
    answers: [],
    words: firstWords,
    example: "",
    shown: { kind: "asking" }
}

export const chosenRule = ({ shown }: InventDraft): Rule | undefined =>
    shown.kind === "chosen" ? shown.rule : undefined

/** The opening words of the message, which the learner scrambles by hand. */
export function openingWords(message: Message, count: number): string {
    return message.text.trim().split(/\s+/).slice(0, count).join(" ")
}

/** The sentence plus the answers to the engine's questions, as the translator reads it. */
export function spokenRule({ sentence, answers }: InventDraft): string {
    const added = answers.map(({ detail, text }) => `${detailQuestions[detail]} ${text}`)
    return [sentence.trim(), ...added].join(" ")
}

export function writeSentence(draft: InventDraft, sentence: string): InventDraft {
    // Answers belong to the sentence they were asked about.
    return { ...draft, sentence, answers: [] }
}

export function answerDetail(draft: InventDraft, detail: DetailKey, text: string): InventDraft {
    const others = draft.answers.filter((answer) => answer.detail !== detail)
    return { ...draft, answers: [...others, { detail, text: text.trim() }] }
}

/** One rule is shown straight away; two or more wait for the learner to pick. */
function showRules(
    rules: readonly Rule[],
    message: Message,
    via: Via,
    unseen: readonly string[] = []
): Shown {
    const readings = mergeReadings(rules, message)
    const only = readings[0]
    if (!only) return { kind: "asking", notice: { kind: "unsupported" } }
    return readings.length === 1
        ? { kind: "chosen", via, rule: only.rule, unseen }
        : { kind: "choosing", via, rules: readings.map(({ rule }) => rule) }
}

export function afterTranslation(
    draft: InventDraft,
    result: TranslateResult<"secret-messages">,
    message: Message
): InventDraft {
    const ask = (notice: Notice): InventDraft => ({ ...draft, shown: { kind: "asking", notice } })
    switch (result.kind) {
        case "readings": {
            const via: Via = { kind: "words", said: draft.sentence }
            return { ...draft, shown: showRules(result.readings, message, via) }
        }
        case "unavailable":
            // The sentence stays; the by-hand way needs nothing but this phone.
            return { ...ask({ kind: "unavailable" }), way: "hand" }
        default:
            return ask(result)
    }
}

export function afterExample(
    draft: InventDraft,
    inference: Inference,
    message: Message
): InventDraft {
    if (inference.kind === "readings") {
        const shown = showRules(inference.readings, message, { kind: "hand" }, inference.unseen)
        return { ...draft, shown }
    }
    const notice: Notice = { kind: "example", reason: inference.reason }
    const words = inference.kind === "needs-more" ? draft.words + 1 : draft.words
    return { ...draft, words, shown: { kind: "asking", notice } }
}

/** Asks for another word when two rules both explain the example. */
export function addWord(draft: InventDraft): InventDraft {
    return { ...draft, way: "hand", words: draft.words + 1, shown: { kind: "asking" } }
}

export function choose(draft: InventDraft, rule: Rule): InventDraft {
    if (draft.shown.kind !== "choosing") return draft
    return { ...draft, shown: { kind: "chosen", via: draft.shown.via, rule, unseen: [] } }
}

export function edited(draft: InventDraft, rule: Rule | undefined): InventDraft {
    return {
        ...draft,
        shown: rule
            ? { kind: "chosen", via: { kind: "edited" }, rule, unseen: [] }
            : { kind: "asking" }
    }
}

/** What stands for "yours" beside history's version: their words, or their steps. */
export function yourRows(draft: InventDraft): readonly string[] {
    if (draft.shown.kind !== "chosen") return []
    const { via, rule } = draft.shown
    if (via.kind !== "words") return describeRule(rule)
    const answers = draft.answers.map(({ text }) => text)
    return [`“${via.said.trim()}”`, ...answers.map((text) => `Added: ${text}`)]
}

/** The last rule that was broken, kept so a repair that changes nothing is noticed. */
export type Sent = { readonly rule: Rule; readonly messageText: string; readonly attack: string }

export function sameAsBefore(rule: Rule, message: Message, last: Sent | undefined): boolean {
    return (
        last !== undefined &&
        last.messageText === message.text &&
        mergeReadings([last.rule, rule], message).length === 1
    )
}

/** Why the rule can't be sent yet, in words, or nothing when it can. */
export function sendBlocker(
    draft: InventDraft,
    parsed: MessageResult,
    { used = [], last }: { used?: readonly string[]; last?: Sent } = {}
): string | undefined {
    if (parsed.kind === "too-short") {
        return `Write at least ${parsed.minimum} letters, enough for a codebreaker to count. This has ${parsed.count}.`
    }
    const { shown } = draft
    if (shown.kind === "choosing") return "Pick the one you meant first."
    if (shown.kind === "asking") return "Tell me how you’ll scramble it first."
    if (shown.via.kind === "words" && shown.via.said !== draft.sentence) {
        return "You changed your words. Press “Read it back” first."
    }
    const made = createInventionFromRule(parsed.message, shown.rule, { usedPadKeys: used })
    if (made.kind === "invalid") {
        // The evidence itself is shown on the step where it happens.
        return made.friend
            ? "Your friend can’t undo this. Look for the ✗ in your steps."
            : made.reason
    }
    if (sameAsBefore(shown.rule, parsed.message, last)) return "That works the same way as before."
}
