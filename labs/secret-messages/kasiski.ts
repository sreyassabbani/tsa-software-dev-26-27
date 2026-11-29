import { countOccurrences } from "../../engine/counting"
import { alphabet, alphabetSize, letterIndex, wrap } from "./cipher"
import { letterLogFrequency, quadgramScorer } from "./english"

type Repeat = { readonly chunk: string; readonly spacing: number }
type PeriodCandidate = { readonly period: number; votes: number; repeats: Repeat[] }

export type KasiskiEvidence = {
    readonly kind: "kasiski"
    readonly period: number
    readonly repeats: readonly Repeat[]
    readonly plaintext: string
}

function periods(ciphertext: string): PeriodCandidate[] {
    // Leave enough observations in each column for the frequency estimate.
    const maxPeriod = Math.min(32, Math.floor(ciphertext.length / 16))
    const candidates = Array.from(
        { length: maxPeriod },
        (_, i): PeriodCandidate => ({
            period: i + 1,
            votes: 0,
            repeats: []
        })
    )

    for (const size of [5, 4, 3]) {
        const previous = new Map<string, number[]>()
        for (let start = 0; start <= ciphertext.length - size; start++) {
            const chunk = ciphertext.slice(start, start + size)
            const earliers = previous.get(chunk) ?? []
            for (const earlier of earliers) {
                const spacing = start - earlier
                if (spacing < size) {
                    continue
                }
                for (const candidate of candidates) {
                    if (spacing % candidate.period === 0) {
                        candidate.votes += size - 2
                        if (candidate.repeats.length < 3) {
                            candidate.repeats.push({ chunk, spacing })
                        }
                    }
                }
            }
            earliers.push(start)
            previous.set(chunk, earliers)
        }
    }
    return candidates
        .filter(({ votes }) => votes > 0)
        .sort((a, b) => b.votes - a.votes || a.period - b.period)
}

function decipherColumns(ciphertext: string, period: number, weights: readonly number[]) {
    const shifts = Array.from({ length: period }, (_, column) => {
        const letters: number[] = []
        for (let i = column; i < ciphertext.length; i += period) {
            letters.push(letterIndex(ciphertext[i] as string))
        }
        const counts = countOccurrences(letters)
        let bestShift = 0
        let bestScore = Number.NEGATIVE_INFINITY
        for (let shift = 0; shift < alphabetSize; shift++) {
            let score = 0
            for (const [letter, count] of counts) {
                score += count * (weights[wrap(letter - shift)] as number)
            }
            if (score > bestScore) {
                bestShift = shift
                bestScore = score
            }
        }
        return bestShift
    })
    return Array.from(
        ciphertext,
        (letter, i) => alphabet[wrap(letterIndex(letter) - (shifts[i % period] as number))]
    ).join("")
}

/**
 * One reading for each key length the repeated chunks allow. `weights` says how
 * common each letter should be in the text that was moved by the key.
 */
export function repeatingKeyReadings(
    ciphertext: string,
    weights: readonly number[] = letterLogFrequency
): readonly KasiskiEvidence[] {
    return periods(ciphertext).map(({ period, repeats }) => ({
        kind: "kasiski",
        period,
        repeats,
        plaintext: decipherColumns(ciphertext, period, weights)
    }))
}

export function crackRepeatingKey(ciphertext: string): KasiskiEvidence | undefined {
    let best: KasiskiEvidence | undefined
    let bestScore = Number.NEGATIVE_INFINITY
    for (const reading of repeatingKeyReadings(ciphertext)) {
        // Check complete reads for English to distinguish a factor from the true period.
        const score = quadgramScorer(reading.plaintext)()
        if (
            score > bestScore ||
            (score === bestScore && best !== undefined && reading.period < best.period)
        ) {
            bestScore = score
            best = reading
        }
    }
    return best
}
