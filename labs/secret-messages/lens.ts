/**
 * What the adversary expects to see at each place of a text, just before the one
 * secret step. It knows every earlier step, so it runs them on a message made of
 * one letter, once for each letter, and notes what that letter became in each place.
 */
import { alphabet, alphabetSize, letterIndex } from "./cipher"
import { letterLogFrequency } from "./english"
import type { Rule, RuleStep } from "./rule"
import { runRule } from "./rule-run"
import type { Shape } from "./shape"
import { lengthBefore } from "./undo"

/**
 * One row of 26 weights for each place: how likely each letter is there. A row of
 * zeros marks an extra letter, which says nothing about the message.
 */
export type Lens = Float64Array

/** English everywhere: nothing was done to the letters first. */
export function plainLens(length: number): Lens {
    const lens = new Float64Array(length * alphabetSize)
    for (let i = 0; i < length; i++) lens.set(letterLogFrequency, i * alphabetSize)
    return lens
}

export function lensAfter(steps: readonly RuleStep[], length: number, shape: Shape): Lens {
    if (steps.length === 0) return plainLens(length)
    const rule = { steps } as unknown as Rule
    const letters = lengthBefore(steps, length)
    const seen = [...alphabet].map((letter) => runRule(rule, letter.repeat(letters), shape))
    const lens = new Float64Array(length * alphabetSize)
    for (let i = 0; i < length; i++) {
        // An extra letter stays the same whatever the message says.
        if (seen[0]?.[i] === seen[1]?.[i]) continue
        for (let english = 0; english < alphabetSize; english++) {
            const became = letterIndex(seen[english]?.[i] as string)
            lens[i * alphabetSize + became] = letterLogFrequency[english] as number
        }
    }
    return lens
}

export function isExtra(lens: Lens, place: number): boolean {
    return lens[place * alphabetSize] === 0
}
