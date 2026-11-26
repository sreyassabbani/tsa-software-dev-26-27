import { expect, test } from "bun:test"
import { alphabet } from "./cipher"
import {
    type CipherStep,
    createInvention,
    createMessage,
    decrypt,
    encrypt,
    telegram
} from "./index"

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
    const result = createInvention(telegram, [step])
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    expect(encrypt(result.invention)).not.toBe(telegram.letters)
    expect(decrypt(result.invention)).toBe(telegram.letters)
})

test.each(
    [allSteps, allSteps.toReversed()].map((stack) => [stack] as const)
)("reverses step order when undoing a mixed stack", (stack) => {
    const result = createInvention(telegram, stack)
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    expect(decrypt(result.invention)).toBe(telegram.letters)
})

test.each([
    [{ kind: "shift", by: Number.NaN }],
    [{ kind: "shift", by: 0.5 }],
    [{ kind: "substitution", mapping: "A".repeat(26) }],
    [{ kind: "substitution", mapping: alphabet.slice(1) }],
    [{ kind: "repeating-key", keyword: "" }],
    [{ kind: "autokey", keyword: "A B" }],
    [{ kind: "one-time-pad", key: "ABC" }],
    [{ kind: "one-time-pad", key: "1".repeat(telegram.letters.length) }]
] as const)("rejects invalid %p data with a reason", (step) => {
    expect(createInvention(telegram, [step])).toMatchObject({
        kind: "invalid",
        stepIndex: 0,
        reason: expect.any(String)
    })
})

test("returns a validation reason for a malformed step loaded from data", () => {
    const malformed = JSON.parse('{"kind":"autokey"}')
    expect(createInvention(telegram, [malformed])).toMatchObject({
        kind: "invalid",
        stepIndex: 0,
        reason: expect.any(String)
    })
})

test("pad history rejects reuse across messages and within a stack", () => {
    const step = { kind: "one-time-pad", key: pad.toLowerCase() } as const
    const first = createInvention(telegram, [step])
    const other = createMessage("A".repeat(telegram.letters.length))
    if (first.kind !== "valid" || other.kind !== "valid") {
        throw new Error("The test needs two validated messages.")
    }
    expect(first.usedPadKeys).toEqual([pad])
    expect(createInvention(other.message, [{ ...step, key: pad }], first)).toMatchObject({
        kind: "invalid",
        stepIndex: 0
    })
    expect(createInvention(other.message, [step, step])).toMatchObject({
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
    const result = createInvention(input.message, [step])
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    expect(encrypt(result.invention).slice(0, expected.length)).toBe(expected)
})
