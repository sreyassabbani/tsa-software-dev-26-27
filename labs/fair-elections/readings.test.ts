import { describe, expect, it } from "bun:test"
import { evaluateRule } from "./evaluate"
import { knownRule, knownRules } from "./known-rules"
import { behaviorKey, mergeVotingReadings, whereTheySplit } from "./readings"

const points = (...values: number[]) => knownRule({ kind: "points", points: values })

describe("readings", () => {
    it("merges rules that pick the same winners", () => {
        const merged = mergeVotingReadings([knownRules.plurality, points(5), points(1, 0, 0)])
        expect(merged).toHaveLength(1)
        expect(merged[0]?.rule).toBe(knownRules.plurality)
    })

    it("keeps rules that differ only in how ties break", () => {
        const drawn = knownRule(knownRules.plurality.count, "draw")
        expect(mergeVotingReadings([knownRules.plurality, drawn])).toHaveLength(2)
    })

    it("tells every listed method apart", () => {
        const keys = Object.values(knownRules).map(behaviorKey)
        expect(new Set(keys).size).toBe(keys.length)
    })

    it("separates one count of last places from removing by last places", () => {
        const once = knownRule({ kind: "fewest-last" })
        expect(behaviorKey(once)).not.toBe(behaviorKey(knownRules.coombs))
    })

    it("shows an election where two readings really disagree", () => {
        const split = whereTheySplit(knownRules.irv, knownRules.coombs)
        if (!split) throw new Error("expected a split")
        expect(evaluateRule(split.election, knownRules.irv).winner).not.toBe(
            evaluateRule(split.election, knownRules.coombs).winner
        )
        expect(whereTheySplit(knownRules.irv, knownRules.irv)).toBeUndefined()
    })
})
