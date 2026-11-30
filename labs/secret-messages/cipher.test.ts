import { expect, test } from "bun:test"
import { createMessage, decrypt, encrypt, telegram } from "./index"
import { createInventionFromRule } from "./invention"
import type { CipherStep } from "./legacy-steps"
import { inventFromSteps } from "./legacy-steps.fixtures"
import { move, rule } from "./rule.fixtures"
import { createRule } from "./rule-create"

const mapping = "QWERTYUIOPASDFGHJKLZXCVBNM"
const pad = "QWERTYUIOPASDFGHJKLZXCVBNM".repeat(14).slice(0, telegram.letters.length)

const allSteps = [
    { kind: "shift", by: -29 },
    { kind: "substitution", mapping },
    { kind: "repeating-key", keyword: "LEMON" },
    { kind: "autokey", keyword: "QUEENLY" },
    { kind: "one-time-pad", key: pad }
] as const satisfies readonly CipherStep[]

test.each(allSteps.map((step) => [step.kind, step] as const))("%s round-trips", (_, step) => {
    const result = inventFromSteps(telegram, [step])
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    expect(encrypt(result.invention)).not.toBe(telegram.letters)
    expect(decrypt(result.invention)).toBe(telegram.letters)
})

test.each(
    [allSteps, allSteps.toReversed()].map((stack) => [stack] as const)
)("reverses step order when undoing a mixed stack", (stack) => {
    const result = inventFromSteps(telegram, stack)
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    expect(decrypt(result.invention)).toBe(telegram.letters)
})

const badRules = [
    move({ kind: "fixed", by: Number.NaN }),
    move({ kind: "fixed", by: 0.5 }),
    {
        kind: "replace",
        table: [
            { from: "A", to: "B" },
            { from: "A", to: "C" }
        ]
    },
    { kind: "replace", table: [] },
    move({ kind: "keyword", keyword: "", after: "repeat" }),
    move({ kind: "keyword", keyword: "A B", after: "message" }),
    move({ kind: "pad", key: "ABC" }),
    move({ kind: "pad", key: "1".repeat(telegram.letters.length) })
]

test.each(
    badRules.map((step) => [step] as const)
)("rejects invalid %p data with a reason", (step) => {
    expect(createRule({ steps: [step] }, { letters: telegram.letters.length })).toMatchObject({
        kind: "invalid",
        stepIndex: 0,
        reason: expect.any(String)
    })
})

test("returns a validation reason for a malformed step loaded from data", () => {
    const malformed = JSON.parse('{"kind":"move","amount":{"kind":"keyword"}}')
    expect(createRule({ steps: [malformed] }, { letters: telegram.letters.length })).toMatchObject({
        kind: "invalid",
        stepIndex: 0,
        reason: expect.any(String)
    })
})

test("pad history rejects reuse across messages and within a stack", () => {
    const step = move({ kind: "pad", key: pad.toLowerCase() })
    const first = createInventionFromRule(telegram, rule(step))
    const other = createMessage("A".repeat(telegram.letters.length))
    if (first.kind !== "valid" || other.kind !== "valid") {
        throw new Error("The test needs two validated messages.")
    }
    expect(first.usedPadKeys).toEqual([pad])
    expect(createInventionFromRule(other.message, rule(step), first)).toMatchObject({
        kind: "invalid",
        stepIndex: 0
    })
    expect(createInventionFromRule(other.message, rule(step, step))).toMatchObject({
        kind: "invalid",
        stepIndex: 1
    })
})

test.each([
    [{ kind: "repeating-key", keyword: "LEMON" }, "LXFOPVEFRNHR"],
    [{ kind: "autokey", keyword: "QUEENLY" }, "QNXEPVYTWTWP"]
] as const)("matches a known %p example", (step, expected) => {
    const input = createMessage("Attack at dawn! ".repeat(25))
    if (input.kind !== "valid") {
        throw new Error("The example needs at least 300 letters.")
    }
    const result = inventFromSteps(input.message, [step])
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    expect(encrypt(result.invention).slice(0, expected.length)).toBe(expected)
})
