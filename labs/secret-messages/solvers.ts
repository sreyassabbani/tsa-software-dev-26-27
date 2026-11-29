/** The older attack for each kind of secret moved by a key. */
import { autokeyReadings } from "./autokey"
import { alphabet, alphabetSize, letterIndex, wrap } from "./cipher"
import { finished } from "./instruction-words"
import { repeatingKeyReadings } from "./kasiski"
import { isExtra, type Lens } from "./lens"
import { likelyPeriods } from "./likeness"
import { ruleLimits } from "./rule"
import { decipherColumns } from "./shifted-columns"

/** Which publication the adversary may lean on. */
export type Era = "1883" | "1922" | "1925"

export type Solved = {
    readonly text: string
    /** The same reading with other letters wherever nothing could be worked out. */
    readonly other?: string
    readonly line: string
    /** Set for a repeating key, so that a nearly right reading can be corrected. */
    readonly period?: number
}

/** Key lengths read in full after ranking them by how uneven their groups look. */
const lengthsRead = 4
/** Starting-key lengths worth reading in full for each combination. */
const startingKeysRead = 1

/**
 * After the starting word, the key is the scrambled text, so each letter is one
 * subtraction. Every starting length is tried, and the one whose letters look
 * most like the expected ones is kept.
 */
function afterStartingWord(text: string, lens: Lens): Solved[] {
    const letters = Uint8Array.from(text, letterIndex)
    let best = { length: 0, fit: Number.NEGATIVE_INFINITY }
    for (let length = 1; length <= Math.min(ruleLimits.keyword, text.length / 2); length++) {
        let sum = 0
        let counted = 0
        for (let i = length; i < letters.length; i++) {
            if (isExtra(lens, i)) continue
            const read = wrap((letters[i] as number) - (letters[i - length] as number))
            sum += lens[i * alphabetSize + read] as number
            counted++
        }
        if (sum / counted > best.fit) best = { length, fit: sum / counted }
    }
    const { length } = best
    if (length === 0) return []
    let tail = ""
    for (let i = length; i < letters.length; i++) {
        tail += alphabet[wrap((letters[i] as number) - (letters[i - length] as number))]
    }
    return [
        {
            text: "A".repeat(length) + tail,
            other: "B".repeat(length) + tail,
            line: finished.scrambledKey(length)
        }
    ]
}

export function solve(
    secret: "repeating-word" | "starting-key" | "scrambled-key",
    text: string,
    lens: Lens,
    era: Era
): readonly Solved[] {
    if (secret === "scrambled-key") return afterStartingWord(text, lens)
    if (secret === "starting-key") {
        return autokeyReadings(text, lens, startingKeysRead, ruleLimits.keyword).map(
            ({ plaintext, primer }) => ({
                text: plaintext,
                line: finished.startingKey(primer.length)
            })
        )
    }
    if (era === "1883") {
        return repeatingKeyReadings(text, lens).map(({ plaintext, period }) => ({
            text: plaintext,
            period,
            line: finished.repeats(period)
        }))
    }
    return likelyPeriods(text, lens, lengthsRead).map((period) => ({
        text: decipherColumns(text, period, lens),
        period,
        line: finished.alike(period)
    }))
}
