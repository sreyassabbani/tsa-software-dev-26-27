import { ALL_WORDS, arsenal, createInvention, createQrRule, formatBits } from "@/labs/torn-qr"
import { bigSmudge } from "@/labs/torn-qr/history"
import type { SearchResult } from "./trail"

export function searchSmudges(input: unknown): SearchResult {
    const made = createQrRule(input)
    if (made.kind !== "valid") throw new Error(made.reason)
    const invention = createInvention(made.rule)
    if (invention.kind !== "valid") throw new Error(invention.reason)
    const outcome = arsenal.attack(invention.invention, bigSmudge.year)
    if (outcome.kind === "survived") return { kind: "held" }
    const { input: original, flippedIndices } = outcome.evidence
    const message = ALL_WORDS.find((word) => formatBits(word) === original)
    if (!message) throw new Error("Snag found a message outside the codebook")
    return { kind: "broken", example: { message, spots: flippedIndices } }
}
