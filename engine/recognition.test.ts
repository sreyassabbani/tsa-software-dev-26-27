import { describe, expect, test } from "bun:test"
import { compareBehavior, type Family, recognize } from "./recognition"

// A toy subject: a rule that maps a letter to a letter.
type Rule = (letter: string) => string
const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]
const shift =
    (by: number): Rule =>
    (letter) =>
        String.fromCharCode(((letter.charCodeAt(0) - 65 + by) % 26) + 65)

const families: Family<Rule>[] = [
    {
        id: "identity",
        name: "No cipher at all",
        by: "nobody",
        year: 0,
        matches: (rule) => letters.every((letter) => rule(letter) === letter)
    },
    {
        id: "shift",
        name: "A shift",
        by: "Julius Caesar",
        year: -50,
        matches: (rule) => {
            const by = (rule("A").charCodeAt(0) - 65 + 26) % 26
            return letters.every((letter) => rule(letter) === shift(by)(letter))
        }
    }
]

describe("recognize", () => {
    test("names the most specific family that matches", () => {
        expect(recognize(shift(0), families)).toMatchObject({
            kind: "recognized",
            family: { id: "identity" }
        })
        expect(recognize(shift(3), families)).toMatchObject({
            kind: "recognized",
            family: { id: "shift" }
        })
    })

    test("says unknown instead of guessing", () => {
        const reversed: Rule = (letter) => String.fromCharCode(155 - letter.charCodeAt(0))
        expect(recognize(reversed, families)).toEqual({ kind: "unknown" })
    })
})

describe("compareBehavior", () => {
    test("reports identical behavior", () => {
        expect(compareBehavior(shift(3), shift(3), letters)).toEqual({
            kind: "identical",
            checked: 26
        })
    })

    test("finds the first input where two behaviors differ", () => {
        const almost: Rule = (letter) => (letter === "C" ? "Z" : shift(3)(letter))
        const comparison = compareBehavior(almost, shift(3), letters)
        expect(comparison).toEqual({
            kind: "different",
            checked: 26,
            agreement: 25 / 26,
            firstDifference: { input: "C", ours: "Z", theirs: "F" }
        })
    })
})
