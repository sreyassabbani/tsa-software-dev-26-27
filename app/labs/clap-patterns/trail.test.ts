import { expect, test } from "bun:test"
import { createClapRule } from "@/labs/clap-patterns"
import { firstCard, loadTrail, saveTrail, snagChecks } from "./trail"

test("restores validated rules and rejects tampering", () => {
    const made = createClapRule({ kind: "stride", start: 0, every: 3 })
    if (made.kind !== "valid") throw new Error(made.reason)
    const trail = [firstCard, { kind: "reveal", rule: made.rule }] as const
    expect(loadTrail(saveTrail(trail))).toEqual(trail)
    expect(
        loadTrail(
            '[{"kind":"opening","pattern":[true]},{"kind":"reveal","rule":{"kind":"stride","start":-1,"every":3}}]'
        )
    ).toBeUndefined()
    expect(loadTrail("bad")).toBeUndefined()
})

test("restores snag checks from the validated rule, not stored evidence", () => {
    const raw = JSON.stringify([
        firstCard,
        {
            kind: "snag",
            year: 2003,
            rule: { kind: "stride", start: 0, every: 3 },
            checks: [{ passed: true }]
        }
    ])
    const trail = loadTrail(raw)
    const card = trail?.[1]
    if (!card || card.kind !== "snag") throw new Error("expected snag")
    expect(snagChecks(card).some((check) => !check.passed)).toBe(true)
})
