/**
 * A repeating key moves every `period`th letter by the same amount. Each such
 * column is solved by counting, and wrong columns are then fixed by reading.
 */
import { alphabet, alphabetSize, letterIndex, wrap } from "./cipher"
import { englishness } from "./english"
import type { Lens } from "./lens"

function shiftBack(text: string, shifts: readonly number[]): string {
    return Array.from(
        text,
        (letter, i) => alphabet[wrap(letterIndex(letter) - (shifts[i % shifts.length] as number))]
    ).join("")
}

export function decipherColumns(ciphertext: string, period: number, lens: Lens): string {
    const letters = Uint8Array.from(ciphertext, letterIndex)
    const shifts = Array.from({ length: period }, (_, column) => {
        let bestShift = 0
        let bestScore = Number.NEGATIVE_INFINITY
        for (let shift = 0; shift < alphabetSize; shift++) {
            let score = 0
            for (let i = column; i < letters.length; i += period) {
                let read = (letters[i] as number) - shift
                if (read < 0) read += alphabetSize
                score += lens[i * alphabetSize + read] as number
            }
            if (score > bestScore) {
                bestShift = shift
                bestScore = score
            }
        }
        return bestShift
    })
    return shiftBack(ciphertext, shifts)
}

/** More passes than this have never changed a reading that was going to come out. */
const passes = 4

/**
 * What a reader does when a few places come out wrong: try another amount for one
 * column, keep it if the words look more like English, and repeat. `finish` undoes
 * any earlier steps, so that words are judged in the message's own order. Returns
 * the corrected text from before those steps.
 */
export function polish(
    ciphertext: string,
    period: number,
    reading: string,
    finish: (text: string) => string = (text) => text
): string {
    const shifts = Array.from({ length: period }, (_, i) =>
        wrap(letterIndex(ciphertext[i] as string) - letterIndex(reading[i] as string))
    )
    let best = englishness(finish(reading))
    for (let pass = 0, changed = true; changed && pass < passes; pass++) {
        changed = false
        for (let column = 0; column < period; column++) {
            for (let shift = 0; shift < alphabetSize; shift++) {
                const trial = shifts.with(column, shift)
                const score = englishness(finish(shiftBack(ciphertext, trial)))
                if (score > best) {
                    best = score
                    shifts[column] = shift
                    changed = true
                }
            }
        }
    }
    return shiftBack(ciphertext, shifts)
}
