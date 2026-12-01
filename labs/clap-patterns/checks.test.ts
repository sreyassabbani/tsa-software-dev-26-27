import { expect, test } from "bun:test"
import { findPrefixError, runChecks } from "./checks"
import { createClapRule } from "./rule-create"
import { findUnevenWindows } from "./windows"

test("prefix evidence uses a strict one-step boundary", () => {
    expect(findPrefixError([true, true, true, false, false, false, false, false], 3)).toEqual({
        length: 2,
        actual: 2,
        ideal: 0.75
    })
    expect(findPrefixError([true, false, false, false], 1)).toBeUndefined()
})

test("wrapping windows expose uneven equal stretches", () => {
    const pattern = [0, 2, 4, 7, 10].map(Number)
    const evidence = findUnevenWindows(Array.from({ length: 13 }, (_, i) => pattern.includes(i)))
    if (!evidence) throw new Error("expected uneven windows")
    expect(Math.abs(evidence.first.count - evidence.second.count)).toBeGreaterThan(1)
})

test("reruns all checks against the current rule, including count failures", () => {
    const made = createClapRule({ kind: "stride", start: 0, every: 3 })
    if (made.kind !== "valid") throw new Error(made.reason)
    const results = runChecks(made.rule, [
        { kind: "prefix", beats: 8, claps: 3 },
        { kind: "windows", beats: 13, claps: 5 },
        { kind: "windows", beats: 8, claps: 5 }
    ])
    expect(results.map((result) => result.passed)).toEqual([true, false, false])
    expect(results[2]?.evidence?.kind).toBe("invalid")
})
