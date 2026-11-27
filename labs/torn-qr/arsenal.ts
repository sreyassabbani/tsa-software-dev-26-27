import { createArsenal, type Technique } from "../../engine/adversary"
import { firstFailing } from "../../engine/search"
import { type CodeEntry, decodeWord, flipBits, formatBits } from "./code"
import { modelV, reedSolomon } from "./history"

export type QrInvention = {
    readonly steps: readonly import("./code").CodeStep[]
    readonly codebook: readonly CodeEntry[]
    readonly codewordLength: number
    readonly minDistance: number
}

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

type FlipCase = {
    readonly entry: CodeEntry
    readonly indices: readonly number[]
}

function* singleFlipCases(codebook: readonly CodeEntry[], length: number): Generator<FlipCase> {
    for (let i = 0; i < length; i++) {
        for (const entry of codebook) {
            yield { entry, indices: [i] }
        }
    }
}

function* doubleFlipCases(codebook: readonly CodeEntry[], length: number): Generator<FlipCase> {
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
        const corrupted = flipBits(entry.codeword, indices)
        const decoded = decodeWord(corrupted, invention.codebook)
        if (decoded.kind === "ambiguous") return true
        return formatBits(decoded.word) !== formatBits(entry.word)
    })

    if (found.kind === "none") return { kind: "held" }

    const { entry, indices } = found.failing
    const corrupted = flipBits(entry.codeword, indices)
    const decoded = decodeWord(corrupted, invention.codebook)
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
    ...reedSolomon,
    id: "double-flip",
    name: "Flipping two bits at once",
    attempt(invention) {
        return testNoise(
            invention,
            "double-flip",
            doubleFlipCases(invention.codebook, invention.codewordLength)
        )
    }
} satisfies Technique<QrInvention, FlipEvidence> & typeof reedSolomon

export const arsenal = createArsenal<QrInvention, FlipEvidence>([
    singleFlipTechnique,
    doubleFlipTechnique
])
