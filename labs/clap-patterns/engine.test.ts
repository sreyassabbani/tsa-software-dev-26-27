import { describe, expect, test } from "bun:test"
import { arsenal, rerunChecks } from "./arsenal"
import { branches, runBranch } from "./branches"
import { describeClapRule } from "./describe"
import { evaluateClaps } from "./evaluate"
import { recognizeClaps } from "./families"
import { methodNames } from "./method-names.fixtures"
import { createClapRule } from "./rule-create"

const rule = (input: unknown) => {
    const result = createClapRule(input)
    if (result.kind !== "valid") throw new Error(result.reason)
    return result.rule
}
describe("clap instructions", () => {
    test("validates and copies gap patterns", () => {
        const pattern = [3, 3, 2]
        const r = rule({ kind: "gaps", start: 0, pattern })
        pattern[0] = 1
        expect(evaluateClaps(r, 8, 3).kind).toBe("played")
        expect(createClapRule({ kind: "gaps", start: 0, pattern: [0] }).kind).toBe("invalid")
    })
    test("supports explicit counters and reports wrong counts", () => {
        expect(
            evaluateClaps(
                rule({ kind: "counter", start: 0, add: 1, threshold: 3, subtract: 3 }),
                8,
                3
            ).kind
        ).toBe("invalid")
        expect(
            evaluateClaps(
                rule({
                    kind: "counter",
                    start: 0,
                    add: "claps",
                    threshold: "beats",
                    subtract: "beats"
                }),
                8,
                3
            ).kind
        ).toBe("played")
    })
    test("rounding and pairing place the requested claps", () => {
        for (const input of [{ kind: "rounded", rounding: "floor", offset: 0 }, { kind: "pair" }])
            expect(evaluateClaps(rule(input), 13, 5).kind).toBe("played")
    })
    test("checks in order and runs branches unchanged", () => {
        const r = rule({ kind: "counter", start: 0 })
        expect(arsenal.attack(r, 2003).kind).toBe("survived")
        expect(rerunChecks(r, 2003)).toHaveLength(4)
        for (const branch of branches) expect(runBranch(r, branch).trace.kind).toBe("played")
    })
    test("recognizes behavior and keeps names out of descriptions", () => {
        const r = rule({ kind: "counter", start: 0 })
        expect(recognizeClaps(r)).toContain("balanced")
        expect(recognizeClaps(r)).toContain("fixed-origin")
        expect(describeClapRule(r)).not.toMatch(methodNames)
        expect(recognizeClaps(rule({ kind: "stride", start: 0, every: 3 }))).toContain("partial")
    })
})

test("branch evidence measures the line and compares rotations", () => {
    const result = runBranch(rule({ kind: "rounded", rounding: "floor", offset: 0 }), branches[0])
    expect(result.trace.kind).toBe("played")
    if (result.lineError) {
        expect(result.matchesRhythm).toBe(true)
        expect(result.lineError).toHaveLength(9)
        expect(result.lineError[8]).toBe(0)
    } else throw new Error("expected evidence")
})

test("recognition distinguishes grouping and fixed origin", () => {
    expect(recognizeClaps(rule({ kind: "pair" }))).toContain("grouping")
    expect(recognizeClaps(rule({ kind: "counter", start: 0 }))).not.toContain("grouping")
    expect(recognizeClaps(rule({ kind: "counter", start: 0 }))).toContain("fixed-origin")
})
