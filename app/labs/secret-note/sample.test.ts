import { expect, test } from "bun:test"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { outsideExample, runSample } from "./sample"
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

test("Geocaching changes the distance and keeps the learner's own result", () => {
    const example = outsideExample(
        rule([{ kind: "move", amount: { kind: "fixed", by: 1 } }]),
        "caesar"
    )
    expect(example?.sample.scrambled).toBe("Voefs uif cfodi")
    expect(example?.kind === "geocache" && example.adapted).toBe(elsewhere.geocache.scrambled)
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
