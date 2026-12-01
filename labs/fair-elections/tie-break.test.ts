import { describe, expect, it } from "bun:test"
import { withoutCandidate } from "./ballots"
import { lettered } from "./elections"
import { evaluateRule } from "./evaluate"
import { knownRule } from "./known-rules"
import { tieOrder } from "./tie-break"

const election = lettered([
    ["CBA", 2],
    ["BCA", 1]
])
const everyone = election.candidates

describe("tie order", () => {
    it("goes by the alphabet", () => {
        expect(tieOrder("alphabetical", election, everyone)).toEqual(["A", "B", "C"])
    })

    it("favors fewer last places, then the alphabet", () => {
        expect(tieOrder("fewest-last", election, everyone)).toEqual(["B", "C", "A"])
    })

    it("breaks a tie on first choices using only the tied places' second choices", () => {
        const profile = lettered([
            ["ABC", 1],
            ["ACB", 2],
            ["BCA", 3]
        ])
        const rule = knownRule({ kind: "points", points: [1] }, "next-choices")
        expect(evaluateRule(profile, rule).winner).toBe("B")
    })

    it("continues to third choices, then goes alphabetically", () => {
        const profile = lettered([
            ["ACB", 2],
            ["BC", 2]
        ])
        const rule = knownRule({ kind: "points", points: [1] }, "next-choices")
        expect(evaluateRule(profile, rule).winner).toBe("B")
        expect(
            evaluateRule(
                lettered([
                    ["ACB", 2],
                    ["BCA", 2]
                ]),
                rule
            ).winner
        ).toBe("A")
    })

    it("draws the same order every time, whatever order the names arrive in", () => {
        const reversed = { ...election, candidates: ["C", "B", "A"] }
        const first = tieOrder("draw", election, everyone)
        expect(tieOrder("draw", reversed, reversed.candidates)).toEqual(first)
        expect([...first].sort()).toEqual(["A", "B", "C"])
    })

    it("keeps the drawn order after someone is removed", () => {
        const full = tieOrder("draw", election, everyone)
        const left = tieOrder("draw", withoutCandidate(election, full[0] as string), everyone)
        expect(left).toEqual(full.slice(1))
    })
})
