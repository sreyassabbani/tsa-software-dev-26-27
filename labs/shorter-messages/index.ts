import { countOccurrences } from "../../engine/counting"
import type { Measurement } from "../../engine/lab"
import type { Family } from "../../engine/recognition"
import { telegram, telegramSource } from "../secret-messages/telegram"
import { analyzeTable, type CompressionInvention } from "./arsenal"
import type { CompressionFamilyId } from "./beats"
import { ascii, huffman, kraft, morseVail } from "./history"
import { buildHuffmanCodes } from "./huffman"
import type { CodeTable } from "./sardinas-patterson"

export {
    arsenal,
    type CompressionEvidence,
    type CompressionInvention
} from "./arsenal"
export { type CompressionFamilyId, cruxFor, open, revealFor } from "./beats"
export { ascii, deflate, huffman, morseVail, sardinasPatterson } from "./history"
export { buildHuffmanCodes, compressText } from "./huffman"
export {
    type AmbiguityWitness,
    type CodeTable,
    findShortestAmbiguity,
    isPrefixFree,
    isUniquelyDecodable
} from "./sardinas-patterson"

export const firstEra = morseVail.year

export const SYMBOLS = ["E", "T", "A", "O", "I", "N", "S", "R"] as const
export type SymbolKey = (typeof SYMBOLS)[number]

/** Real English letters from the 1917 Zimmermann telegram filtered to the 8 core letters. */
export const SAMPLE_LETTERS = [...telegram.letters]
    .filter((ch): ch is SymbolKey => (SYMBOLS as readonly string[]).includes(ch))
    .join("")

/** Says on screen that the letter counts are a sample, and where the sample comes from. */
export const SAMPLE_NOTE = `Sample passage: the ${SAMPLE_LETTERS.length} letters E, T, A, O, I, N, S and R from the ${telegramSource.year} ${telegramSource.name}. Source: ${telegramSource.url}`

export const SAMPLE_COUNTS: Readonly<Record<SymbolKey, number>> = (() => {
    const map = countOccurrences(SAMPLE_LETTERS)
    return {
        E: map.get("E") ?? 0,
        T: map.get("T") ?? 0,
        A: map.get("A") ?? 0,
        O: map.get("O") ?? 0,
        I: map.get("I") ?? 0,
        N: map.get("N") ?? 0,
        S: map.get("S") ?? 0,
        R: map.get("R") ?? 0
    }
})()

/** Test fixtures only. Never offered on screen: learners type their own codes (AGENTS.md rule 10). */
export const PRESET_TABLES: Readonly<Record<"fixed" | "short-common" | "huffman", CodeTable>> = {
    fixed: {
        E: "000",
        T: "001",
        A: "010",
        O: "011",
        I: "100",
        N: "101",
        S: "110",
        R: "111"
    },
    "short-common": {
        E: "0",
        T: "1",
        A: "00",
        O: "01",
        I: "10",
        N: "11",
        S: "000",
        R: "001"
    },
    huffman: buildHuffmanCodes(SAMPLE_COUNTS)
}

export type CompressionResult =
    | { readonly kind: "valid"; readonly invention: CompressionInvention }
    | { readonly kind: "invalid"; readonly reason: string }

export function createInvention(table: CodeTable): CompressionResult {
    for (const sym of SYMBOLS) {
        const code = table[sym]
        if (!code || !/^[01]+$/.test(code)) {
            return { kind: "invalid", reason: `Give ${sym} a code made of 0s and 1s.` }
        }
        if (code.length > 8) {
            return { kind: "invalid", reason: `Keep ${sym} to 8 bits or fewer.` }
        }
    }
    for (const key of Object.keys(table)) {
        if (!(SYMBOLS as readonly string[]).includes(key)) {
            return { kind: "invalid", reason: `${key} isn’t one of the letters in this message.` }
        }
    }
    return {
        kind: "valid",
        invention: analyzeTable(table, SAMPLE_LETTERS, SAMPLE_COUNTS)
    }
}

function isFixedLength(table: CodeTable): boolean {
    const lengths = new Set(SYMBOLS.map((s) => table[s]?.length ?? 0))
    return lengths.size === 1
}

function isFrequencyOrdered(table: CodeTable): boolean {
    const eLen = table.E?.length ?? 99
    const rLen = table.R?.length ?? 0
    return eLen < rLen
}

type CompressionFamily = Family<CompressionInvention> & {
    readonly id: CompressionFamilyId
    readonly source: string
}

export const families = [
    {
        id: "huffman",
        name: "Huffman code",
        by: huffman.by,
        year: huffman.year,
        source: huffman.source,
        matches: (inv) => inv.uniquelyDecodable && inv.totalBits <= inv.optimalBits
    },
    {
        id: "fixed-length",
        name: "Fixed-length code",
        by: ascii.by,
        year: ascii.year,
        source: ascii.source,
        matches: (inv) => inv.uniquelyDecodable && isFixedLength(inv.table)
    },
    {
        id: "prefix-free",
        name: "Prefix-free code",
        by: kraft.by,
        year: kraft.year,
        source: kraft.source,
        matches: (inv) => inv.prefixFree
    },
    {
        id: "frequency-ordered",
        name: "Frequency-ordered code",
        by: morseVail.by,
        year: morseVail.year,
        source: morseVail.source,
        matches: (inv) => isFrequencyOrdered(inv.table)
    }
] as const satisfies readonly CompressionFamily[]

export function measure(invention: CompressionInvention): readonly Measurement[] {
    const avg = Math.round((invention.totalBits / invention.sampleLetters.length) * 100) / 100
    return [
        {
            id: "total-bits",
            label: "Passage",
            value: invention.totalBits,
            unit: "bits",
            better: "lower"
        },
        {
            id: "avg-bits",
            label: "Average",
            value: avg,
            unit: "bits per letter",
            better: "lower"
        },
        {
            id: "bit-limit",
            label: "Shortest possible",
            value: invention.optimalBits,
            unit: "bits",
            better: "lower"
        }
    ]
}
