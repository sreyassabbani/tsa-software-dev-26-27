import { quadgramScorer } from "./english"
import { minimumLetters } from "./message"
import { crackSubstitution } from "./substitution"

export const MIN_DECOY_INTERVAL = 2
export const MAX_DECOY_INTERVAL = 8
const MAX_UNIQUE_DECOY_LETTERS = 6

export type DecoyEvidence = {
    readonly kind: "decoys"
    readonly every: number
    readonly removed: number
    readonly sampleDecoys: string
    readonly plaintext: string
}

function splitAtInterval(ciphertext: string, every: number) {
    let payload = ""
    let dropped = ""
    const stride = every + 1

    for (let i = 0; i < ciphertext.length; i++) {
        const ch = ciphertext[i] as string
        if ((i + 1) % stride === 0) {
            dropped += ch
        } else {
            payload += ch
        }
    }

    return { payload, dropped }
}

/**
 * Scans regular decoy intervals (2–8), discards intervals whose dropped pool
 * looks like natural varied text, and cracks any underlying single-alphabet layer.
 */
export function crackDecoys(
    ciphertext: string,
    seed: number,
    shiftOnly: boolean
): DecoyEvidence | undefined {
    let best: DecoyEvidence | undefined
    let bestScore = Number.NEGATIVE_INFINITY

    for (let every = MIN_DECOY_INTERVAL; every <= MAX_DECOY_INTERVAL; every++) {
        const { payload, dropped } = splitAtInterval(ciphertext, every)
        if (dropped.length === 0 || payload.length < minimumLetters) continue
        const uniqueDropped = new Set(dropped)
        if (uniqueDropped.size > MAX_UNIQUE_DECOY_LETTERS) continue

        const candidates = [payload, crackSubstitution(payload, seed, shiftOnly).plaintext]
        for (const candidate of candidates) {
            const rating = quadgramScorer(candidate)()
            if (rating > bestScore) {
                bestScore = rating
                best = {
                    kind: "decoys",
                    every,
                    removed: dropped.length,
                    sampleDecoys: [...uniqueDropped].sort().join(""),
                    plaintext: candidate
                }
            }
        }
    }

    return best
}
