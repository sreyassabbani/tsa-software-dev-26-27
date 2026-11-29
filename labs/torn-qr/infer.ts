/**
 * The way in with no network: the learner writes what they would send for a few
 * messages, and the engine works out which rules would do exactly that.
 */
import { parseBits } from "./code"
import { type Example, fitCount, fitPosition, wholePatterns } from "./infer-fit"
import { mergeQrReadings } from "./readings"
import { type QrRule, type QrStart, qrLimits } from "./rule"
import { createQrRule } from "./rule-create"
import { allMessages } from "./table"

export type { Example } from "./infer-fit"

export type QrInference =
    /**
     * Every reading fits all that was written. `next` is a message not written yet,
     * for telling several readings apart or showing that one was not what was meant.
     */
    | { readonly kind: "readings"; readonly readings: readonly QrRule[]; readonly next?: string }
    /** `next` is the message the learner should write out to settle it. */
    | { readonly kind: "needs-more"; readonly reason: string; readonly next: string }
    | { readonly kind: "mismatch"; readonly reason: string }

/**
 * The messages asked for, in order. The first five are chosen so that no two
 * "odd or even number of 1s" rules agree on all of them; the sixth double-checks.
 */
export const exampleMessages: readonly string[] = [
    "1011",
    "0110",
    "0000",
    "1000",
    "0100",
    "1111",
    ...["0001", "0010", "0011", "0101", "0111", "1001", "1010", "1100", "1101", "1110"]
]

/** A pattern across the whole string is believable early; bit-by-bit rules need proof. */
const enoughForPattern = 2
const enoughForChoice = 4
const enoughForBits = 6
const maxChoices = 3

function clean(examples: readonly Example[]): readonly Example[] | { reason: string } {
    const seen = new Map<string, string>()
    for (const example of examples) {
        const message = parseBits(example.message)
        const sent = parseBits(example.sent)
        if (message?.length !== 4 || !sent) return { reason: "Use only 1s and 0s." }
        if (sent.length === 0) return { reason: "Write at least one bit." }
        if (sent.length > qrLimits.bits) {
            return { reason: `Keep what you send to ${qrLimits.bits} bits or fewer.` }
        }
        const key = message.join("")
        if ((seen.get(key) ?? sent.join("")) !== sent.join("")) {
            return { reason: `You wrote two different things for ${key}.` }
        }
        seen.set(key, sent.join(""))
    }
    const lengths = [...new Set([...seen.values()].map((sent) => sent.length))]
    if (lengths.length > 1) {
        return {
            reason: `Your versions have different lengths: ${lengths[0]} bits and ${lengths[1]}. Every message needs the same number of bits.`
        }
    }
    return [...seen].map(([message, sent]) => ({ message, sent }))
}

/** All the bit-by-bit rules that fit, up to a few; `unclear` is the first bit with none. */
function bitByBit(examples: readonly Example[]) {
    const length = examples[0]?.sent.length ?? 0
    const echoes = examples.every(({ message, sent }) => sent.startsWith(message))
    const starts: QrStart = echoes ? "message" : "empty"
    const first = echoes ? 4 : 0
    const simple = Array.from({ length }, (_, i) => fitPosition(examples, i))
    let choices: unknown[][] = [[]]
    for (let position = first; position < length; ) {
        const count =
            examples.length >= enoughForBits ? fitCount(examples, position, simple) : undefined
        let options: readonly unknown[] = count ? [count.step] : []
        if (!count) {
            options = (simple[position] ?? []).map((ones) => ({ kind: "table-bit", ones }))
            // With every message written out, the list itself is the rule.
            if (options.length === 0 && examples.length === allMessages.length) {
                const ones = examples.filter((e) => e.sent[position] === "1").map((e) => e.message)
                options = [{ kind: "table-bit", ones }]
            }
        }
        if (options.length === 0) return { kind: "unclear" as const, position }
        if (choices.length * options.length > maxChoices) return { kind: "many" as const }
        choices = choices.flatMap((steps) => options.map((option) => [...steps, option]))
        position += count?.width ?? 1
    }
    const rules = choices.flatMap((steps) => {
        const made = createQrRule({ starts, steps })
        return made.kind === "valid" ? [made.rule] : []
    })
    return { kind: "rules" as const, rules }
}

export function inferQrFromExamples(pairs: readonly Example[]): QrInference {
    const examples = clean(pairs)
    if ("reason" in examples) return { kind: "mismatch", reason: examples.reason }
    const next = exampleMessages.find((m) => !examples.some((e) => e.message === m)) ?? ""
    const more = (reason: string): QrInference => ({ kind: "needs-more", reason, next })
    const found = (rules: readonly QrRule[]): QrInference => ({
        kind: "readings",
        readings: mergeQrReadings(rules).map(({ rule }) => rule),
        next: next || undefined
    })
    const oneMore = "Write one more, so the pattern is clear."
    if (examples.length < enoughForPattern) return more(oneMore)

    const whole = wholePatterns(examples)
    if (whole.length > 0) return found(whole)
    if (examples.length < enoughForChoice) return more(oneMore)

    const bits = bitByBit(examples)
    if (bits.kind === "many") return more(oneMore)
    if (bits.kind === "unclear") {
        return more(`I can’t find the pattern behind bit ${bits.position + 1} yet. Write one more.`)
    }
    // One fit is only trusted once an example beyond the minimum agrees with it.
    if (bits.rules.length === 1 && examples.length < enoughForBits) return more(oneMore)
    return found(bits.rules)
}
