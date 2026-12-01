import {
    type Bit,
    type CodeEntry,
    type DecodeResult,
    decodeWord,
    flipBits,
    formatBits,
    type Word4
} from "./code"
import { type SentBit, traceWord } from "./encode"
import type { QrInvention } from "./invention"

export type Smudge = { readonly message: Word4; readonly spots: readonly number[] }

export const sampleMessage = [1, 0, 1, 1] as const satisfies Word4

export function readSmudge(
    sent: readonly Bit[],
    spots: readonly number[],
    codebook: readonly CodeEntry[]
) {
    const received = flipBits(sent, spots)
    return { received, decoded: decodeWord(received, codebook) }
}

export const readsOriginal = (message: Word4, decoded: DecodeResult) =>
    decoded.kind === "decoded" && formatBits(decoded.word) === formatBits(message)

export type ReadOutcome = "clean" | "fixed" | "noticed" | "unclear" | "missed" | "misread"

export function readOutcome(message: Word4, decoded: DecodeResult): ReadOutcome {
    if (decoded.kind === "ambiguous") return decoded.distance > 0 ? "noticed" : "unclear"
    if (readsOriginal(message, decoded)) return decoded.distance > 0 ? "fixed" : "clean"
    return decoded.distance === 0 ? "missed" : "misread"
}

/** Indices are positions on the paper, so a shorter strip can leave scratched spots blank. */
export function runSmudge(invention: QrInvention, { message, spots }: Smudge) {
    const sent = traceWord(message, invention.rule)
    const { received, decoded } = readSmudge(
        sent.map(({ bit }) => bit),
        spots,
        invention.codebook
    )
    const matches = decoded.kind === "decoded" ? [decoded.word] : decoded.candidates
    const candidates = matches.map((word) => {
        const strip = traceWord(word, invention.rule)
        const differences = strip.flatMap(({ bit }, i) => (bit === received[i] ? [] : [i]))
        return { word, strip, differences }
    })
    const outcome = readOutcome(message, decoded)
    const located =
        decoded.kind === "decoded" && decoded.distance === 1
            ? candidates[0]?.differences[0]
            : undefined
    const possibleSpots =
        outcome === "noticed" && decoded.distance === 1
            ? [...new Set(candidates.flatMap(({ differences }) => differences))].sort(
                  (a, b) => a - b
              )
            : []
    const last = Math.max(sent.length - 1, ...spots)
    const seen = Array.from({ length: last + 1 }, (_, i): SentBit | undefined =>
        i < sent.length ? { added: sent[i]?.added ?? false, bit: received[i] as Bit } : undefined
    )
    return {
        sent,
        seen,
        decoded,
        candidates,
        outcome,
        located,
        possibleSpots,
        correct: readsOriginal(message, decoded),
        blank: spots.filter((index) => index >= sent.length).length
    }
}

export type SmudgeRun = ReturnType<typeof runSmudge>

export const smudgeKey = ({ message, spots }: Smudge) =>
    `${formatBits(message)}:${[...spots].sort((a, b) => a - b).join(",")}`
