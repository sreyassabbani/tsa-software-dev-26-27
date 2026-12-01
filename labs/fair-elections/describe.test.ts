import { describe, expect, it } from "bun:test"
import { CY_YOUNG_2016 } from "./cy-young-2016"
import { describeVotingRule } from "./describe"
import { dinner } from "./dinner"
import { knownRule, knownRules } from "./known-rules"
import { unlisted, withEveryTieBreak } from "./rules.fixtures"

const every = [
    ...Object.values(knownRules),
    ...Object.values(unlisted).map((count) => knownRule(count))
].flatMap(withEveryTieBreak)

describe("describeVotingRule", () => {
    it("names no method and uses no jargon", () => {
        const text = every.flatMap((rule) => describeVotingRule(rule)).join(" ")
        expect(text).not.toMatch(
            /plurality|borda|runoff|condorcet|copeland|approval|coombs|first-past/i
        )
    })

    it("only adds the unranked places note when the election has partial ballots", () => {
        const note = "If a voter skips a place, count it as a last choice."
        const counts = [knownRules.coombs, knownRule({ kind: "fewest-last" })]
        for (const rule of counts) {
            expect(describeVotingRule(rule, dinner)).not.toContain(note)
            expect(describeVotingRule(rule, CY_YOUNG_2016)).toContain(note)
        }
    })

    it("writes the points a rule really gives", () => {
        expect(describeVotingRule(knownRules.borda)[0]).toBe(
            "For each voter, give their favorite 2 points, their next choice 1 point and their 3rd choice 0 points."
        )
    })

    it("tells apart every rule that is written differently", () => {
        const lines = new Set(every.map((rule) => describeVotingRule(rule).join("|")))
        expect(lines.size).toBe(every.length)
    })

    it("always says what happens when candidates come out even", () => {
        for (const rule of every) {
            expect(describeVotingRule(rule).at(-1)).toStartWith("If places tie")
        }
    })

    it("reads back later ranks in the order they break ties", () => {
        const rule = knownRule({ kind: "points", points: [1] }, "next-choices")
        expect(describeVotingRule(rule).at(-1)).toBe(
            "If places tie, put the one more friends ranked second ahead. If still tied, compare third choices, then go alphabetically."
        )
    })
})
