/**
 * Pattern finding for worked examples: whole-message patterns, and for each sent
 * position the rules that would have produced exactly what the learner wrote.
 */
import { formatBits, parseBits } from "./code"
import { encodeWord } from "./encode"
import { countWidth, type QrRule, type QrStart, type QrStep, qrLimits } from "./rule"
import { createQrRule } from "./rule-create"
import { allMessages, bitGroups, checkOnes } from "./table"

export type Example = { readonly message: string; readonly sent: string }

export function explains(rule: QrRule, examples: readonly Example[]): boolean {
    return examples.every(({ message, sent }) => {
        const word = parseBits(message) as unknown as Parameters<typeof encodeWord>[0]
        return formatBits(encodeWord(word, rule)) === sent
    })
}

function rulesFor(starts: QrStart, steps: readonly unknown[]): readonly QrRule[] {
    const made = createQrRule({ starts, steps })
    return made.kind === "valid" ? [made.rule] : []
}

/** Patterns that account for the whole string at once: nothing added, or the message again. */
export function wholePatterns(examples: readonly Example[]): readonly QrRule[] {
    const { min, max } = qrLimits.times
    const steps: unknown[][] = [[]]
    for (let times = min; times <= max; times++) {
        steps.push([{ kind: "repeat", times }])
        steps.push([{ kind: "resend", times, order: "same" }])
        steps.push([{ kind: "resend", times, order: "backwards" }])
    }
    return steps
        .flatMap((list) => rulesFor("message", list))
        .filter((rule) => explains(rule, examples))
}

/** Every "odd or even number of 1s" rule, plus a bit that never changes. */
const simpleTables: readonly (readonly string[])[] = [
    ...bitGroups.map((group) => checkOnes(group, "odd")),
    ...bitGroups.map((group) => checkOnes(group, "even")),
    [],
    allMessages
]

const matches = (ones: readonly string[], examples: readonly Example[], position: number) =>
    examples.every(({ message, sent }) => (ones.includes(message) ? "1" : "0") === sent[position])

export function fitPosition(
    examples: readonly Example[],
    position: number
): readonly (readonly string[])[] {
    return simpleTables.filter((ones) => matches(ones, examples, position))
}

/**
 * A run of bits that spells out a number of 1s. Only looked for where at least one
 * bit of the run follows no simpler rule.
 */
export function fitCount(
    examples: readonly Example[],
    from: number,
    simple: readonly (readonly unknown[])[]
): { readonly step: QrStep; readonly width: number } | undefined {
    for (const covers of [...bitGroups].reverse()) {
        const width = countWidth(covers.length)
        const run = simple.slice(from, from + width)
        if (width < 2 || run.length < width || run.every((fits) => fits.length > 0)) continue
        const fitsAll = examples.every(({ message, sent }) => {
            const ones = covers.filter((i) => message[i] === "1").length
            return sent.slice(from, from + width) === ones.toString(2).padStart(width, "0")
        })
        if (fitsAll) return { step: { kind: "count", covers }, width }
    }
}
