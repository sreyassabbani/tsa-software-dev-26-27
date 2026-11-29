import { expect, test } from "bun:test"
import { runRule } from "./interpreter"
import { createRuleProgram } from "./program"

test("wraps backward and forward moves and ignores formatting", () => {
    const result = createRuleProgram([{ kind: "shift", by: -27 }])
    if (result.kind === "invalid") throw new Error(result.reason)
    expect(runRule(result.program, "aB, z!")).toEqual({ kind: "applied", output: "ZAY" })
    expect(runRule(result.program, "")).toEqual({ kind: "applied", output: "" })
    expect(runRule(result.program, 24).kind).toBe("invalid")
    expect(runRule(result.program, "AB*XYZ").kind).toBe("unsupported")
})

test("applies a composed program in written order using the current letter positions", () => {
    const result = createRuleProgram([
        { kind: "reverse" },
        { kind: "progressive-shift", start: 1, increment: 2 },
        { kind: "substitution", mapping: "ZYXWVUTSRQPONMLKJIHGFEDCBA" }
    ])
    if (result.kind === "invalid") throw new Error(result.reason)
    expect(runRule(result.program, "abc, xyz")).toEqual({ kind: "applied", output: "ZYXQPO" })
})

test("reports a missing row only when the letter reaches that step", () => {
    const result = createRuleProgram([
        { kind: "shift", by: 1 },
        { kind: "substitution", mapping: `?Z${"?".repeat(24)}` }
    ])
    if (result.kind === "invalid") throw new Error(result.reason)
    expect(runRule(result.program, "AA")).toEqual({ kind: "applied", output: "ZZ" })
    expect(runRule(result.program, "ABA")).toMatchObject({
        kind: "incomplete",
        stepIndex: 1,
        letter: "C"
    })
})
