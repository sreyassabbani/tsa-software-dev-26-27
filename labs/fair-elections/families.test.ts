import { describe, expect, it } from "bun:test"
import { recognize } from "../../engine/recognition"
import { families } from "./families"
import { westminster } from "./history"
import { createInvention } from "./index"
import { knownRule, knownRules } from "./known-rules"
import type { VotingRule } from "./rule"
import { unlisted, withEveryTieBreak } from "./rules.fixtures"

const named = (rule: VotingRule) => {
    const found = recognize(createInvention(rule), families)
    return found.kind === "recognized" ? found.family.id : "unknown"
}
const points = (...values: number[]) => knownRule({ kind: "points", points: values })

describe("recognition by behavior", () => {
    it("recognizes each method whichever way ties break", () => {
        for (const [id, rule] of Object.entries(knownRules)) {
            for (const variant of withEveryTieBreak(rule)) expect(named(variant)).toBe(id as never)
        }
    })

    it("sees through different points that act the same", () => {
        expect(named(points(1, 0, 0))).toBe("plurality")
        expect(named(points(3, 2, 1))).toBe("borda")
    })

    it("recognizes removal rounds written another way", () => {
        const untilOne = knownRule({
            kind: "rounds",
            remove: { kind: "fewest-first" },
            until: "one-left"
        })
        expect(named(untilOne)).toBe("irv")
    })

    it("says so when no listed method matches", () => {
        expect(named(knownRule(unlisted["fewest last places"] as never))).toBe("unknown")
        expect(named(points(5, 4, 0))).toBe("unknown")
    })

    it("gives each family its own source, never a homepage", () => {
        for (const family of families) {
            expect(family.source).toStartWith("https://")
            // A bare host ("https://example.org/") is a homepage, not a source for a claim.
            expect(new URL(family.source).pathname.length).toBeGreaterThan(1)
            expect(family.source).not.toContain("burlingtonvt.gov")
        }
        const sources = families.map((family) => family.source)
        expect(new Set(sources).size).toBe(sources.length)
    })

    it("dates plurality's Westminster claim to 1950, when every seat became single-member", () => {
        expect(westminster.year).toBe(1950)
    })
})
