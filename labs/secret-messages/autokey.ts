import { alphabet, alphabetSize, letterIndex, wrap } from "./cipher"
import { codes, quadgramScorer } from "./english"
import { type Lens, plainLens } from "./lens"

export type AutokeyEvidence = {
    readonly kind: "autokey"
    readonly primer: string
    readonly plaintext: string
}

/** Each recovered letter becomes the key for the letter one primer-length later. */
function autokeyDecrypt(ciphertext: string, primer: string): string {
    let plaintext = ""
    for (let i = 0; i < ciphertext.length; i++) {
        const key = i < primer.length ? primer[i] : plaintext[i - primer.length]
        plaintext +=
            alphabet[wrap(letterIndex(ciphertext[i] as string) - letterIndex(key as string))]
    }
    return plaintext
}

function guessPrimerLetter(ciphertext: Uint8Array, column: number, lag: number, lens: Lens) {
    let bestLetter = 0
    let bestScore = Number.NEGATIVE_INFINITY
    for (let guess = 0; guess < alphabetSize; guess++) {
        let key = guess
        let score = 0
        // Each recovered letter becomes the key for the next row of this column.
        for (let i = column; i < ciphertext.length; i += lag) {
            key = (ciphertext[i] as number) - key
            if (key < 0) key += alphabetSize
            score += lens[i * alphabetSize + key] as number
        }
        if (score > bestScore) {
            bestScore = score
            bestLetter = guess
        }
    }
    return { letter: alphabet[bestLetter] as string, score: bestScore }
}

/**
 * Readings for the `keep` starting-key lengths whose letters look most like the
 * ones the lens expects.
 */
export function autokeyReadings(
    ciphertext: string,
    lens: Lens = plainLens(ciphertext.length),
    keep = Number.POSITIVE_INFINITY,
    longest = 48
): readonly AutokeyEvidence[] {
    const letters = codes(ciphertext)
    // Givierge's recovery treats each column as independent. Leave enough
    // letters per column for the frequency estimate and bound the trial lengths.
    const maxLag = Math.min(longest, Math.floor(letters.length / 8))
    return Array.from({ length: maxLag }, (_, i) => {
        const columns = Array.from({ length: i + 1 }, (_, column) =>
            guessPrimerLetter(letters, column, i + 1, lens)
        )
        return {
            primer: columns.map(({ letter }) => letter).join(""),
            fit: columns.reduce((sum, { score }) => sum + score, 0)
        }
    })
        .sort((a, b) => b.fit - a.fit || a.primer.length - b.primer.length)
        .slice(0, keep)
        .map(({ primer }) => ({
            kind: "autokey",
            primer,
            plaintext: autokeyDecrypt(ciphertext, primer)
        }))
}

export function crackAutokey(ciphertext: string): AutokeyEvidence | undefined {
    let best: AutokeyEvidence | undefined
    let bestScore = Number.NEGATIVE_INFINITY
    for (const reading of autokeyReadings(ciphertext)) {
        // Score complete reads to choose among the trial lengths.
        const score = quadgramScorer(reading.plaintext)()
        // A tie goes to the shorter starting key.
        const shorter = best !== undefined && reading.primer.length < best.primer.length
        if (score > bestScore || (score === bestScore && shorter)) {
            best = reading
            bestScore = score
        }
    }
    return best
}
