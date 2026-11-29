import { expect, test } from "bun:test"
import { createRuleProgram, type RuleStep, ruleStepLimit } from "./program"

test("normalizes settings and snapshots the validated steps", () => {
    const input: RuleStep[] = [
        { kind: "shift", by: -27 },
        { kind: "progressive-shift", start: 54, increment: -27 },
        { kind: "progressive-shift", start: -1, increment: 26 },
        { kind: "substitution", mapping: "ca?defghijklmnopqrstuvwxyz" }
    ]
    const result = createRuleProgram(input)
    if (result.kind === "invalid") throw new Error(result.reason)

    input[0] = { kind: "reverse" }
    expect(result.program.steps).toEqual([
        { kind: "shift", by: 25 },
        { kind: "progressive-shift", start: 2, increment: 25 },
        { kind: "shift", by: 25 },
        { kind: "substitution", mapping: "CA?DEFGHIJKLMNOPQRSTUVWXYZ" }
    ])
    expect(Object.isFrozen(result.program)).toBe(true)
    expect(Object.isFrozen(result.program.steps)).toBe(true)
    expect(result.program.steps.every(Object.isFrozen)).toBe(true)
})

test.each([
    null,
    { kind: "reverse", scope: "word" },
    { kind: "shift", by: "3" },
    { kind: "shift", by: 0.5 },
    { kind: "shift", by: Number.NaN },
    { kind: "progressive-shift", start: 2, increment: Number.MAX_SAFE_INTEGER + 1 },
    { kind: "progressive-shift", start: 2 },
    { kind: "substitution", mapping: "?".repeat(26) },
    { kind: "substitution", mapping: "A".repeat(25) },
    { kind: "substitution", mapping: `${"A".repeat(25)}*` },
    { kind: "format" }
])("rejects an invalid step %p with its index", (step) => {
    expect(createRuleProgram([{ kind: "reverse" }, step])).toMatchObject({
        kind: "invalid",
        stepIndex: 1,
        reason: expect.any(String)
    })
})

test("rejects an empty, sparse or oversized program", () => {
    const step = { kind: "reverse" }
    expect(createRuleProgram([]).kind).toBe("invalid")
    expect(createRuleProgram(Array(1)).kind).toBe("invalid")
    expect(createRuleProgram(Array.from({ length: ruleStepLimit }, () => step)).kind).toBe("valid")
    expect(createRuleProgram(Array.from({ length: ruleStepLimit + 1 }, () => step)).kind).toBe(
        "invalid"
    )
})

test("ignores inherited settings and declines settings supplied through accessors", () => {
    expect(createRuleProgram([Object.create({ kind: "reverse" })]).kind).toBe("invalid")
    let reads = 0
    const step = {
        kind: "shift",
        get by() {
            reads++
            return 3
        }
    }
    expect(createRuleProgram([step]).kind).toBe("invalid")
    expect(reads).toBe(0)
})
