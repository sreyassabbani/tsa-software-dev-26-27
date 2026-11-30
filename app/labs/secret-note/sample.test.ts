import { expect, test } from "bun:test"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { runSample } from "./sample"
import { elsewhere } from "./script"

const rule = (steps: unknown[]): Rule => {
    const made = createRule({ steps }, { letters: 400 })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}

test("a shift of 13 gives the Geocaching hint, and it reads back", () => {
    const sample = runSample(
        rule([{ kind: "move", amount: { kind: "fixed", by: 13 } }]),
        elsewhere.geocache.sample
    )
    expect(sample).toEqual({
        kind: "round-trip",
        scrambled: elsewhere.geocache.scrambled,
        back: elsewhere.geocache.sample
    })
})

test("the learner's own shift runs on the short hint the engine would refuse", () => {
    const sample = runSample(
        rule([{ kind: "move", amount: { kind: "fixed", by: 1 } }]),
        "Under the bench"
    )
    expect(sample.scrambled).toBe("Voefs uif cfodi")
})

test("steps Maya can't undo are never offered as a read-back", () => {
    const sample = runSample(
        rule([
            {
                kind: "replace",
                table: [
                    { from: "O", to: "*" },
                    { from: "E", to: "*" }
                ]
            }
        ]),
        elsewhere.goldBug.sample
    )
    expect(sample.kind).toBe("one-way")
})
