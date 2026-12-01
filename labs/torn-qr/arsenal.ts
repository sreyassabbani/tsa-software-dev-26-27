/**
 * Snag's attacks on a torn-QR invention: flip one bit, then two, in every
 * position of every codeword, and decode the result. Trying every case
 * (instead of random noise) means the same code always breaks on the same,
 * smallest example, which the failure screen can then show bit by bit.
 */
import { createArsenal, type Technique } from "../../engine/adversary"
import { firstFailing } from "../../engine/search"
import { type CodeEntry, formatBits } from "./code"
import { bigSmudge, modelV } from "./history"
import type { QrInvention } from "./invention"
import { readSmudge, readsOriginal } from "./smudge"

export type FlipEvidence = {
    readonly kind: "single-flip" | "double-flip"
    readonly input: string
    readonly sent: string
    readonly corrupted: string
    readonly flippedIndices: readonly number[]
    readonly result: "ambiguous" | "wrong-word"
    readonly decodedAs?: string
    readonly checked: number
}

export type FlipCase = {
    readonly entry: CodeEntry
    readonly indices: readonly number[]
}

export function* singleFlipCases(
    codebook: readonly CodeEntry[],
    length: number
): Generator<FlipCase> {
    for (let i = 0; i < length; i++) {
        for (const entry of codebook) {
            yield { entry, indices: [i] }
        }
    }
}

export function* doubleFlipCases(
    codebook: readonly CodeEntry[],
    length: number
): Generator<FlipCase> {
    for (let i = 0; i < length; i++) {
        for (let j = i + 1; j < length; j++) {
            for (const entry of codebook) {
                yield { entry, indices: [i, j] }
            }
        }
    }
}

function testNoise(
    invention: QrInvention,
    kind: "single-flip" | "double-flip",
    cases: Iterable<FlipCase>
): { readonly kind: "held" } | { readonly kind: "broke"; readonly evidence: FlipEvidence } {
    const found = firstFailing(cases, ({ entry, indices }) => {
        const { decoded } = readSmudge(entry.codeword, indices, invention.codebook)
        return !readsOriginal(entry.word, decoded)
    })

    if (found.kind === "none") return { kind: "held" }

    // The search hands back only the failing case, so decode it once more to show the evidence.
    const { entry, indices } = found.failing
    const { received: corrupted, decoded } = readSmudge(entry.codeword, indices, invention.codebook)
    return {
        kind: "broke",
        evidence: {
            kind,
            input: formatBits(entry.word),
            sent: formatBits(entry.codeword),
            corrupted: formatBits(corrupted),
            flippedIndices: indices,
            result: decoded.kind === "ambiguous" ? "ambiguous" : "wrong-word",
            decodedAs: decoded.kind === "decoded" ? formatBits(decoded.word) : undefined,
            checked: found.checked
        }
    }
}

const singleFlipTechnique = {
    ...modelV,
    id: "single-flip",
    name: "Flipping one bit",
    attempt(invention) {
        return testNoise(
            invention,
            "single-flip",
            singleFlipCases(invention.codebook, invention.codewordLength)
        )
    }
} satisfies Technique<QrInvention, FlipEvidence> & typeof modelV

const doubleFlipTechnique = {
    ...bigSmudge,
    id: "double-flip",
    name: "Flipping two bits",
    attempt(invention) {
        return testNoise(
            invention,
            "double-flip",
            doubleFlipCases(invention.codebook, invention.codewordLength)
        )
    }
} satisfies Technique<QrInvention, FlipEvidence> & typeof bigSmudge

export const arsenal = createArsenal<QrInvention, FlipEvidence>([
    singleFlipTechnique,
    doubleFlipTechnique
])
