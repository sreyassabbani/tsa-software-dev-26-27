import { expect, test } from "bun:test"
import { alphabet } from "./cipher"
import { ruleFromSavedSteps, ruleFromSteps } from "./legacy-steps"
import { runCipher } from "./legacy-steps.fixtures"
import { columns, fixed, keyword, replace, rule } from "./rule.fixtures"
import { createRule } from "./rule-create"
import { encryptRule } from "./rule-run"
import { telegram } from "./telegram"

const letters = telegram.letters.length

// A regression: a draft saved by the block screen must keep meaning the same rule.
test("an old saved step draft migrates to the rule it always meant", () => {
    const saved = JSON.parse(
        JSON.stringify([
            { kind: "shift", by: 3 },
            { kind: "repeating-key", keyword: "KEY" },
            { kind: "autokey", keyword: "LEMON" },
            { kind: "transposition", columns: 5 }
        ])
    ) as unknown[]
    const migrated = createRule(ruleFromSavedSteps(saved), { letters })
    expect(migrated).toEqual({
        kind: "valid",
        rule: rule(fixed(3), keyword("KEY"), keyword("LEMON", "message"), columns(5))
    })
    if (migrated.kind !== "valid") return
    expect(encryptRule(migrated.rule, telegram)).toBe(
        runCipher(telegram.letters, saved as never, "encrypt")
    )
})

test("swapped pairs from the earliest workbench become a whole alphabet", () => {
    const migrated = createRule(
        ruleFromSavedSteps([{ kind: "substitution", pairs: [["A", "E"]] }]),
        { letters }
    )
    expect(migrated).toEqual({ kind: "valid", rule: rule(replace({ A: "E", E: "A" })) })
})

test("steps that make no change still produce no rule", () => {
    const identity = { kind: "substitution", mapping: alphabet } as const
    expect(createRule(ruleFromSteps([identity]), { letters }).kind).toBe("invalid")
})

test("a step the engine has never heard of does not make a rule", () => {
    expect(createRule(ruleFromSavedSteps([{ kind: "mystery" }, null]), { letters }).kind).toBe(
        "invalid"
    )
})
