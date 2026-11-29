import type { BlockSpec, Measurement } from "../../engine/lab"
import type { Family } from "../../engine/recognition"
import type { QrInvention } from "./arsenal"
import type { QrFamilyId } from "./beats"
import { buildCodebook, type CodeStep, minimumDistance } from "./code"
import { cardTrick, hamming, modelV, reedSolomon } from "./history"

export { arsenal, type FlipEvidence, type QrInvention } from "./arsenal"
export { cruxFor, open, type QrFamilyId, revealFor } from "./beats"
export {
    ALL_WORDS,
    type Bit,
    buildCodebook,
    type CodeEntry,
    type CodeStep,
    decodeWord,
    encodeWord,
    flipBits,
    formatBits,
    hammingDistance,
    minimumDistance,
    type Word4
} from "./code"
export { cardTrick, hamming, modelV, qrCode, reedSolomon } from "./history"

export const firstEra = modelV.year

export const blocks = [
    {
        id: "repeat",
        name: "Repeat every bit",
        summary:
            "Send each bit 2, 3 or 5 times. The receiver goes with whichever value shows up most."
    },
    {
        id: "check-bit",
        name: "Add a check bit",
        summary:
            "Pick some bits. Add one more that’s 1 if they hold an odd number of 1s. The receiver recounts to spot a flip."
    },
    {
        id: "grid-parity",
        name: "Check rows and columns",
        summary: "Lay the 4 bits in a 2×2 square and add a check bit for each row and each column."
    }
] as const satisfies readonly (BlockSpec & { id: CodeStep["kind"] })[]

export type QrInventionResult =
    | { readonly kind: "valid"; readonly invention: QrInvention }
    | { readonly kind: "invalid"; readonly reason: string }

export function createInvention(steps: readonly CodeStep[]): QrInventionResult {
    if (steps.length === 0) {
        return { kind: "invalid", reason: "Pick a way to protect the bits." }
    }
    for (const step of steps) {
        if (
            step.kind === "repeat" &&
            (!Number.isInteger(step.times) || step.times < 2 || step.times > 5)
        ) {
            return { kind: "invalid", reason: "Send each bit 2 to 5 times." }
        }
        if (step.kind === "check-bit" && step.covers.length === 0) {
            return { kind: "invalid", reason: "Each check bit needs at least one bit to check." }
        }
        if (
            step.kind === "check-bit" &&
            step.covers.some((c) => !Number.isInteger(c) || c < 0 || c > 3)
        ) {
            return { kind: "invalid", reason: "A check bit can only check bits 1 to 4." }
        }
    }
    const codebook = buildCodebook(steps)
    const codewordLength = codebook[0]?.codeword.length ?? 4
    if (codewordLength > 24) {
        return { kind: "invalid", reason: "Keep what you send to 24 bits or fewer." }
    }
    const minDistance = minimumDistance(codebook)
    return {
        kind: "valid",
        invention: { steps, codebook, codewordLength, minDistance }
    }
}

type QrFamily = Family<QrInvention> & {
    readonly id: QrFamilyId
    readonly source: string
}

/**
 * Behavioral recognition: checks minimum distance and codeword length so a
 * learner who manually builds 3 overlapping check bits is recognized as
 * Hamming(7,4) even without a preset button.
 */
export const families = [
    {
        id: "hamming-7-4",
        name: "Hamming(7,4)",
        by: hamming.by,
        year: hamming.year,
        source: hamming.source,
        matches: (inv) => inv.codewordLength === 7 && inv.minDistance === 3
    },
    {
        id: "grid-parity",
        name: "Row-and-column parity",
        by: cardTrick.by,
        year: cardTrick.year,
        source: cardTrick.source,
        matches: (inv) => inv.codewordLength === 8 && inv.minDistance === 3
    },
    {
        id: "repetition-3",
        name: "3× Repetition code",
        by: "Triple modular redundancy",
        year: 1950,
        source: hamming.source,
        matches: (inv) => inv.codewordLength === 12 && inv.minDistance === 3
    },
    {
        id: "repetition-5",
        name: "5× Repetition code",
        by: "5× majority voting",
        year: 1950,
        source: reedSolomon.source,
        matches: (inv) => inv.codewordLength === 20 && inv.minDistance === 5
    },
    {
        id: "single-parity",
        name: "Single parity bit",
        by: "Parity check",
        year: 1947,
        source: modelV.source,
        matches: (inv) => inv.codewordLength === 5 && inv.minDistance === 2
    }
] as const satisfies readonly QrFamily[]

export function measure(invention: QrInvention): readonly Measurement[] {
    const ratio = Math.round((invention.codewordLength / 4) * 100) / 100
    return [
        {
            id: "codeword-bits",
            label: "Sends",
            value: invention.codewordLength,
            unit: "bits for 4",
            better: "lower"
        },
        {
            id: "overhead",
            label: "Cost",
            value: ratio,
            unit: "× as long",
            better: "lower"
        },
        {
            id: "distance",
            label: "Any two messages differ in",
            value: invention.minDistance,
            unit: "bits or more",
            better: "higher"
        }
    ]
}
