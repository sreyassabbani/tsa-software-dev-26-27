import { createArsenal, type Technique } from "../../engine/adversary"
import { bitLimit, sardinasPatterson } from "./history"
import { buildHuffmanCodes } from "./huffman"
import {
    type CodeTable,
    findShortestAmbiguity,
    isPrefixFree,
    isUniquelyDecodable
} from "./sardinas-patterson"

export type CompressionInvention = {
    readonly table: CodeTable
    readonly sampleLetters: string
    readonly counts: Readonly<Record<string, number>>
    readonly totalBits: number
    readonly optimalBits: number
    readonly optimalTable: CodeTable
    readonly prefixFree: boolean
    readonly uniquelyDecodable: boolean
}

export type CompressionEvidence =
    | {
          readonly kind: "ambiguous"
          readonly bits: string
          readonly firstMessage: string
          readonly secondMessage: string
      }
    | {
          readonly kind: "not-optimal"
          readonly yourBits: number
          readonly optimalBits: number
          readonly wastedBits: number
          readonly optimalTable: CodeTable
      }

const ambiguityTechnique = {
    ...sardinasPatterson,
    id: "ambiguity",
    name: "Finding two messages with the same code",
    by: sardinasPatterson.by,
    year: sardinasPatterson.year,
    attempt(invention) {
        const witness = findShortestAmbiguity(invention.table)
        if (!witness) return { kind: "held" }
        return {
            kind: "broke",
            evidence: {
                kind: "ambiguous",
                bits: witness.bits,
                firstMessage: witness.firstMessage,
                secondMessage: witness.secondMessage
            }
        }
    }
} satisfies Technique<CompressionInvention, CompressionEvidence>

const optimalityTechnique = {
    id: "optimality",
    name: "Counting your bits against the fewest any code could use",
    by: bitLimit.by,
    year: bitLimit.year,
    when: bitLimit.when,
    attempt(invention) {
        if (invention.totalBits <= invention.optimalBits) {
            return { kind: "held" }
        }
        return {
            kind: "broke",
            evidence: {
                kind: "not-optimal",
                yourBits: invention.totalBits,
                optimalBits: invention.optimalBits,
                wastedBits: invention.totalBits - invention.optimalBits,
                optimalTable: invention.optimalTable
            }
        }
    }
} satisfies Technique<CompressionInvention, CompressionEvidence>

export const arsenal = createArsenal<CompressionInvention, CompressionEvidence>([
    ambiguityTechnique,
    optimalityTechnique
])

export function analyzeTable(
    table: CodeTable,
    sampleLetters: string,
    counts: Readonly<Record<string, number>>
): CompressionInvention {
    let totalBits = 0
    for (const [sym, count] of Object.entries(counts)) {
        totalBits += (table[sym]?.length ?? 0) * count
    }
    const optimalTable = buildHuffmanCodes(counts)
    let optimalBits = 0
    for (const [sym, count] of Object.entries(counts)) {
        optimalBits += (optimalTable[sym]?.length ?? 0) * count
    }
    return {
        table,
        sampleLetters,
        counts,
        totalBits,
        optimalBits,
        optimalTable,
        prefixFree: isPrefixFree(table),
        uniquelyDecodable: isUniquelyDecodable(table)
    }
}
