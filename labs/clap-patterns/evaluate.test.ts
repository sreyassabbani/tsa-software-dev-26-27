import { expect, test } from "bun:test"
import { createClapRule } from "./rule-create"
import { evaluateClaps } from "./evaluate"
import { findUnevenWindows } from "./windows"

test("counter instructions work deterministically across supported loops", () => {
    const result = createClapRule({ kind: "counter", start: 0 })
    if (result.kind !== "valid") throw new Error(result.reason)
    for (let beats = 2; beats <= 16; beats++) {
        for (let claps = 1; claps < beats; claps++) {
            const trace = evaluateClaps(result.rule, beats, claps)
            expect(trace).toEqual(evaluateClaps(result.rule, beats, claps))
            expect(trace.kind).toBe("played")
            if (trace.kind === "played") {
                expect(trace.pattern.filter(Boolean)).toHaveLength(claps)
                expect(findUnevenWindows(trace.pattern)).toBeUndefined()
            }
        }
    }
})

test("rejects invalid instructions, cases and wrong counts", () => {
    expect(createClapRule({ kind: "stride", start: 0, every: 0 }).kind).toBe("invalid")
    expect(createClapRule({ kind: "counter", start: 0, extra: true }).kind).toBe("invalid")
    const result = createClapRule({ kind: "stride", start: 0, every: 2 })
    if (result.kind !== "valid") throw new Error(result.reason)
    expect(evaluateClaps(result.rule, 8, 3).kind).toBe("invalid")
    expect(evaluateClaps(result.rule, 1, 1).kind).toBe("invalid")
})
