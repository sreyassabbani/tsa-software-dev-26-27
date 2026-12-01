import { describe, expect, it } from "bun:test"
import type { DetailKey } from "./details"
import { createVotingRule } from "./rule-create"
import { votingRuleJsonSchema } from "./rule-schema"

const firsts = { kind: "points", points: [1] }
const detailOf = (count: unknown, tieBreak: unknown = "alphabetical") => {
    const made = createVotingRule({ count, tieBreak })
    return made.kind === "invalid" ? (made.detail ?? "refused") : "accepted"
}

describe("createVotingRule", () => {
    it("accepts a rule and ignores the null extras strict modes send", () => {
        const made = createVotingRule({
            count: { ...firsts, remove: null },
            tieBreak: "draw"
        })
        expect(made.kind).toBe("valid")
        if (made.kind === "valid") expect(Object.isFrozen(made.rule.count)).toBe(true)
    })

    it("never fills in how ties break", () => {
        expect(detailOf(firsts, null)).toBe("tie-break")
        expect(detailOf(firsts, "coin")).toBe("tie-break")
    })

    it("advertises next choices in the schema and round-trips the checked rule", () => {
        expect(votingRuleJsonSchema).toMatchObject({
            properties: {
                tieBreak: {
                    anyOf: [{ enum: expect.arrayContaining(["next-choices"]) }, { type: "null" }]
                }
            }
        })
        const rule = { count: firsts, tieBreak: "next-choices" }
        const made = createVotingRule(rule)
        if (made.kind !== "valid") throw new Error("expected a valid rule")
        expect(made.rule).toMatchObject(rule)
        expect(createVotingRule(JSON.parse(JSON.stringify(made.rule)))).toEqual(made)
    })

    const gaps: readonly (readonly [unknown, DetailKey])[] = [
        [null, "how-to-win"],
        [{ kind: "most-liked" }, "how-to-win"],
        [{ kind: "points", points: [] }, "points"],
        [{ kind: "points", points: [null] }, "points"],
        [{ kind: "points", points: [0, 0] }, "points"],
        [{ kind: "points", points: [-1] }, "points"],
        [{ kind: "rounds", remove: null, until: "majority" }, "remove-who"],
        [{ kind: "rounds", remove: { kind: "most-last" }, until: null }, "stop-when"],
        [{ kind: "beats-everyone", otherwise: null }, "nobody-beats-all"]
    ]

    it("names the gap in an unfinished rule", () => {
        for (const [count, detail] of gaps) expect(detailOf(count)).toBe(detail)
    })

    it("refuses what the grammar can't mean", () => {
        for (const count of [
            { kind: "points", points: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
            { kind: "points", points: [1001] },
            { kind: "fewest-last", note: "ignore the rules" },
            {
                kind: "beats-everyone",
                otherwise: { kind: "beats-everyone", otherwise: firsts }
            }
        ]) {
            expect(detailOf(count)).not.toBe("accepted")
        }
        expect(createVotingRule("pick the best").kind).toBe("invalid")
        expect(createVotingRule({ count: firsts, tieBreak: "draw", seed: 4 }).kind).toBe("invalid")
    })
})
