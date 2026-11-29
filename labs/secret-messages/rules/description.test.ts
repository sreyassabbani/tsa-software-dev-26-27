import { expect, test } from "bun:test"
import { describeRule } from "./description"
import { createRuleProgram } from "./program"

test("describes only the supplied steps and identifies missing rows", () => {
    const result = createRuleProgram([
        { kind: "shift", by: -1 },
        { kind: "progressive-shift", start: 0, increment: 2 },
        { kind: "reverse" },
        { kind: "substitution", mapping: `AB${"?".repeat(24)}` }
    ])
    if (result.kind === "invalid") throw new Error(result.reason)
    expect(describeRule(result.program)).toEqual([
        "Move every letter backward 1 place, wrapping around the alphabet.",
        "Start with a forward move of 0. Add 2 to the move for each next letter. Wrap around the alphabet.",
        "Write the letters in reverse order.",
        "Replace each letter using these pairs (A → A, B → B). Other letters still need a replacement."
    ])
})
