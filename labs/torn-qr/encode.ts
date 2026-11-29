/** The interpreter: runs a rule's steps on one 4-bit message. */
import { ALL_WORDS, type Bit, type CodeEntry, formatBits, type Word4 } from "./code"
import { countWidth, type QrRule, type QrStep } from "./rule"

/** One bit as sent. `added` is false only for the first copy of each message bit. */
export type SentBit = { readonly bit: Bit; readonly added: boolean }

const extra = (bit: number): SentBit => ({ bit: bit as Bit, added: true })

function applyStep(sent: readonly SentBit[], step: QrStep, word: Word4): readonly SentBit[] {
    const ones = (covers: readonly number[]) => covers.reduce((sum, i) => sum + (word[i] ?? 0), 0)
    switch (step.kind) {
        case "repeat":
            return sent.flatMap((one) => [
                one,
                ...Array.from({ length: step.times - 1 }, () => extra(one.bit))
            ])
        case "resend": {
            const order = step.order === "same" ? sent : [...sent].reverse()
            const again = order.map(({ bit }) => extra(bit))
            return [...sent, ...Array.from({ length: step.times - 1 }, () => again).flat()]
        }
        case "check-bit":
            return [...sent, extra(ones(step.covers) % 2 === (step.when === "odd" ? 1 : 0) ? 1 : 0)]
        case "count": {
            const digits = ones(step.covers)
                .toString(2)
                .padStart(countWidth(step.covers.length), "0")
            return [...sent, ...[...digits].map((digit) => extra(Number(digit)))]
        }
        case "table-bit":
            return [...sent, extra(step.ones.includes(formatBits(word)) ? 1 : 0)]
    }
}

export function traceWord(word: Word4, rule: QrRule): readonly SentBit[] {
    const start: readonly SentBit[] =
        rule.starts === "message" ? word.map((bit) => ({ bit, added: false })) : []
    return rule.steps.reduce((sent, step) => applyStep(sent, step, word), start)
}

export function encodeWord(word: Word4, rule: QrRule): readonly Bit[] {
    return traceWord(word, rule).map(({ bit }) => bit)
}

/** What the rule sends for each of the 16 messages. This is all of its behavior. */
export function buildCodebook(rule: QrRule): readonly CodeEntry[] {
    return ALL_WORDS.map((word) => ({ word, codeword: encodeWord(word, rule) }))
}
