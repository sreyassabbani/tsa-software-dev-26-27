import { alphabet, alphabetSize, letterIndex, runCipher, wrap } from "./cipher"
import { letterLogFrequency, quadgramScorer } from "./english"

export type AutokeyEvidence = {
    readonly kind: "autokey"
    readonly primer: string
    readonly plaintext: string
}

function guessPrimerLetter(ciphertext: readonly number[], column: number, lag: number): string {
    let bestLetter = 0
    let bestScore = Number.NEGATIVE_INFINITY
    for (let guess = 0; guess < alphabetSize; guess++) {
        let key = guess
        let score = 0
        // Each recovered letter becomes the key for the next row of this column.
        for (let i = column; i < ciphertext.length; i += lag) {
            key = wrap((ciphertext[i] as number) - key)
            score += letterLogFrequency[key] as number
        }
        if (score > bestScore) {
            bestScore = score
            bestLetter = guess
        }
    }
    return alphabet[bestLetter] as string
}

export function crackAutokey(ciphertext: string): AutokeyEvidence | undefined {
    const letters = Array.from(ciphertext, letterIndex)
    // Givierge's recovery treats each column as independent. Leave enough
    // letters per column for the frequency estimate and bound the trial lengths.
    const maxLag = Math.min(32, Math.floor(letters.length / 16))
    let best: AutokeyEvidence | undefined
    let bestScore = Number.NEGATIVE_INFINITY
    for (let lag = 1; lag <= maxLag; lag++) {
        const primer = Array.from({ length: lag }, (_, column) =>
            guessPrimerLetter(letters, column, lag)
        ).join("")
        const plaintext = runCipher(ciphertext, [{ kind: "autokey", keyword: primer }], "decrypt")
        // Score complete reads to choose among the trial lengths.
        const score = quadgramScorer(plaintext)()
        if (score > bestScore) {
            best = { kind: "autokey", primer, plaintext }
            bestScore = score
        }
    }
    return best
}
