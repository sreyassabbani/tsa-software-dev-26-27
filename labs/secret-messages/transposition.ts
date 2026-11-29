import { transposeDecrypt } from "./cipher"
import { quadgramScorer } from "./english"

export const MIN_TRANSPOSITION_COLUMNS = 2
export const MAX_TRANSPOSITION_COLUMNS = 12

export type TranspositionEvidence = {
    readonly kind: "transposition"
    readonly columns: number
    readonly plaintext: string
}

/**
 * Tries every width from 2 to 12 columns and scores each reassembled plaintext
 * against English quadgram frequencies to recover columnar transposition.
 */
export function crackTransposition(ciphertext: string): TranspositionEvidence {
    let bestColumns = MIN_TRANSPOSITION_COLUMNS
    let bestPlaintext = ""
    let bestScore = Number.NEGATIVE_INFINITY

    for (let columns = MIN_TRANSPOSITION_COLUMNS; columns <= MAX_TRANSPOSITION_COLUMNS; columns++) {
        const candidate = transposeDecrypt(ciphertext, columns)
        const rating = quadgramScorer(candidate)()
        if (rating > bestScore) {
            bestScore = rating
            bestColumns = columns
            bestPlaintext = candidate
        }
    }

    return {
        kind: "transposition",
        columns: bestColumns,
        plaintext: bestPlaintext
    }
}
