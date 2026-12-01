/**
 * What the learner's words or examples turn into, as the next card on the trail.
 * Pure: the translator's answer or the engine's inference goes in, a card comes out.
 */
import type { TranslateResult } from "@/app/translator/client"
import { inferFromExamples } from "@/labs/secret-messages/infer"
import { mergeReadings } from "@/labs/secret-messages/readings"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { type NoteCard, type NoteTrail, tries } from "./trail"
import { examples, message, type Writing } from "./writing"

/** Whether two rules scramble this note the same way. */
export const sameOnNote = (a: Rule, b: Rule) => mergeReadings([a, b], message).length === 1

/** The rule Snag last tried, which a change has to differ from. */
export const lastTried = (trail: NoteTrail): Rule | undefined => tries(trail).at(-1)?.card.rule

/**
 * Random letters arrive long enough for any message. Only as many as this note
 * needs are kept, so the saved trail stays small and every step has enough.
 */
export function fitToNote(rule: Rule): Rule {
    let length = message.letters.length
    const steps = rule.steps.map((step) => {
        if (step.kind === "decoys") length += Math.floor(length / step.every)
        if (step.kind !== "move" || step.amount.kind !== "pad") return step
        return { ...step, amount: { ...step.amount, key: step.amount.key.slice(0, length) } }
    })
    const made = createRule({ steps }, { letters: message.letters.length })
    return made.kind === "valid" ? made.rule : rule
}

export function settle(trail: NoteTrail, writing: Writing, rules: readonly Rule[]): NoteCard {
    const readings = mergeReadings(rules.map(fitToNote), message)
    const only = readings[0]
    if (!only) return { kind: "unreadable", writing, reason: { kind: "unsupported" } }
    if (readings.length > 1) {
        return { kind: "compare", writing, rules: readings.map(({ rule }) => rule) }
    }
    return chosen(trail, writing, only.rule)
}

/** One rule: the steps on the note, unless Snag already tried one that works the same. */
export function chosen(trail: NoteTrail, writing: Writing, rule: Rule): NoteCard {
    const tried = lastTried(trail)
    return tried && sameOnNote(tried, rule)
        ? { kind: "same", writing }
        : { kind: "steps", writing, rule }
}

export function fromWords(
    trail: NoteTrail,
    writing: Writing,
    result: TranslateResult<"secret-messages">
): NoteCard {
    switch (result.kind) {
        case "readings":
            return settle(trail, writing, result.readings)
        case "needs-detail":
            return { kind: "detail", writing, detail: result.detail, answer: "" }
        case "named-method":
            return { kind: "unreadable", writing, reason: { kind: "named-method" } }
        case "not-a-cipher":
            return {
                kind: "unreadable",
                writing,
                reason:
                    result.what === "other"
                        ? { kind: "unsupported" }
                        : { kind: "not-a-cipher", what: result.what }
            }
        case "unsupported":
            return {
                kind: "unreadable",
                writing,
                reason: { kind: "unsupported" },
                help: { kind: "pending" }
            }
        case "unavailable":
            return {
                kind: "unreadable",
                writing,
                reason: { kind: result.reason === "offline" ? "offline" : "unavailable" }
            }
    }
}

export function fromExamples(trail: NoteTrail, writing: Writing): NoteCard {
    const found = inferFromExamples(message, examples(writing))
    switch (found.kind) {
        case "readings": {
            const readings = mergeReadings(found.readings, message)
            const only = readings[0]
            if (readings.length === 1 && only && found.unseen.length > 0) {
                return { kind: "unseen", writing, rule: only.rule, unseen: found.unseen }
            }
            return settle(trail, writing, found.readings)
        }
        case "needs-more":
            return {
                kind: "hand",
                writing: { ...writing, words: writing.words + 1 },
                opening: "more"
            }
        default:
            return { kind: "hand", writing, opening: "mismatch" }
    }
}
