import { describe, expect, it } from "bun:test"
import { condorcetWinner } from "./ballots"
import { BURLINGTON_FINALISTS } from "./burlington"
import { lettered } from "./elections"
import { evaluateRule } from "./evaluate"
import { knownRule, knownRules } from "./known-rules"
import { allElections, unlisted, withEveryTieBreak } from "./rules.fixtures"

const winner = (rule: keyof typeof knownRules) =>
    evaluateRule(BURLINGTON_FINALISTS, knownRules[rule]).winner

describe("counting", () => {
    it("picks three different winners from the same Burlington ballots", () => {
        expect(winner("plurality")).toBe("Kurt Wright")
        expect(winner("irv")).toBe("Bob Kiss")
        expect(winner("condorcet")).toBe("Andy Montroll")
    })

    it("keeps each removal round and stops at a majority", () => {
        const { rounds } = evaluateRule(BURLINGTON_FINALISTS, knownRules.irv)
        expect(rounds.map((round) => round.removed)).toEqual(["Andy Montroll", undefined])
        expect(rounds[1]?.scores).toEqual([
            { candidate: "Bob Kiss", score: 4313 },
            { candidate: "Kurt Wright", score: 4061 }
        ])
    })

    it("runs until one is left when told to", () => {
        const rule = knownRule({
            kind: "rounds",
            remove: { kind: "fewest-first" },
            until: "one-left"
        })
        expect(evaluateRule(BURLINGTON_FINALISTS, rule).rounds).toHaveLength(2)
    })

    it("removes by last places", () => {
        const election = lettered([
            ["ABC", 4],
            ["BCA", 3],
            ["CBA", 2]
        ])
        const { winner, rounds } = evaluateRule(election, knownRules.coombs)
        expect(rounds[0]?.removed).toBe("A")
        expect(winner).toBe("B")
    })

    it("lets the tie-break decide who is removed", () => {
        const election = lettered([
            ["ABC", 2],
            ["BAC", 1],
            ["CAB", 1]
        ])
        const { rounds } = evaluateRule(election, knownRules.irv)
        expect(rounds[0]?.removed).toBe("C")
    })

    it("removes the loser of the two weakest candidates' matchup", () => {
        const election = lettered([
            ["ABC", 4],
            ["BCA", 3],
            ["CBA", 2]
        ])
        const rule = knownRule({
            kind: "rounds",
            remove: { kind: "loses-one-on-one" },
            until: "one-left"
        })
        expect(evaluateRule(election, rule).rounds[0]?.removed).toBe("C")
    })

    it("falls back only when nobody wins every matchup", () => {
        const rule = knownRule(unlisted["beats everyone, else points"] as never)
        for (const election of allElections) {
            const expected =
                condorcetWinner(election) ?? evaluateRule(election, knownRules.borda).winner
            expect(evaluateRule(election, rule).winner).toBe(expected)
        }
    })

    it("always names a candidate who is on the ballot, the same way twice", () => {
        const rules = [
            ...Object.values(knownRules),
            ...Object.values(unlisted).map((count) => knownRule(count))
        ].flatMap(withEveryTieBreak)
        for (const rule of rules) {
            for (const election of allElections) {
                const result = evaluateRule(election, rule)
                expect(election.candidates).toContain(result.winner)
                expect(evaluateRule(election, rule)).toEqual(result)
            }
        }
    })

    it("refuses an election with nobody in it", () => {
        expect(() => evaluateRule({ candidates: [], groups: [] }, knownRules.irv)).toThrow()
    })
})
