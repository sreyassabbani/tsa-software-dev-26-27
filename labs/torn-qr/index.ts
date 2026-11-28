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
        summary: "Send each bit 2×, 3×, or 5× and let majority vote decide."
    },
    {
        id: "check-bit",
        name: "Add a check bit",
        summary: "Add 1 bit that makes a chosen subset of data bits have an even sum."
    },
    {
        id: "grid-parity",
        name: "Row & column parity",
        summary: "Put the 4 bits in a 2×2 grid and check every row and column."
    }
] as const satisfies readonly (BlockSpec & { id: CodeStep["kind"] })[]

export type QrInventionResult =
    | { readonly kind: "valid"; readonly invention: QrInvention }
    | { readonly kind: "invalid"; readonly reason: string }

export function createInvention(steps: readonly CodeStep[]): QrInventionResult {
    if (steps.length === 0) {
        return { kind: "invalid", reason: "Add at least one protection block below." }
    }
    for (const step of steps) {
        if (
            step.kind === "repeat" &&
            (!Number.isInteger(step.times) || step.times < 2 || step.times > 5)
        ) {
            return { kind: "invalid", reason: "Repeat count must be between 2 and 5." }
        }
        if (step.kind === "check-bit" && step.covers.length === 0) {
            return { kind: "invalid", reason: "Pick at least one data bit for every check bit." }
        }
        if (
            step.kind === "check-bit" &&
            step.covers.some((c) => !Number.isInteger(c) || c < 0 || c > 3)
        ) {
            return { kind: "invalid", reason: "Check-bit covers must name data bits 0–3." }
        }
    }
    const codebook = buildCodebook(steps)
    const codewordLength = codebook[0]?.codeword.length ?? 4
    if (codewordLength > 24) {
        return { kind: "invalid", reason: "Keep the encoded block to 24 bits or fewer." }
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
            label: "Encoded block",
            value: invention.codewordLength,
            unit: "bits for 4 data bits",
            better: "lower"
        },
        {
            id: "overhead",
            label: "Cost",
            value: ratio,
            unit: "bits/bit",
            better: "lower"
        },
        {
            id: "distance",
            label: "Min distance",
            value: invention.minDistance,
            unit: "flips apart",
            better: "higher"
        }
    ]
}
