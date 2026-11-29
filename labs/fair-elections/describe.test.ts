import { describe, expect, it } from "bun:test"
import { describeVotingRule } from "./describe"
import { knownRule, knownRules } from "./known-rules"
import { unlisted, withEveryTieBreak } from "./rules.fixtures"

const every = [
    ...Object.values(knownRules),
    ...Object.values(unlisted).map((count) => knownRule(count))
].flatMap(withEveryTieBreak)

describe("describeVotingRule", () => {
    it("names no method and uses no jargon", () => {
        const text = every.flatMap(describeVotingRule).join(" ")
        expect(text).not.toMatch(
            /plurality|borda|runoff|condorcet|copeland|approval|coombs|first-past/i
        )
    })

    it("writes the points a rule really gives", () => {
        expect(describeVotingRule(knownRules.borda)[0]).toBe(
            "On each ballot, the 1st choice gets 2 points, the 2nd gets 1 and the 3rd gets 0."
        )
    })

    it("tells apart every rule that is written differently", () => {
        const lines = new Set(every.map((rule) => describeVotingRule(rule).join("|")))
        expect(lines.size).toBe(every.length)
    })

    it("always says what happens when candidates come out even", () => {
        for (const rule of every) {
            expect(describeVotingRule(rule).at(-1)).toStartWith("When candidates come out even")
        }
    })
})
