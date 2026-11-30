import { expect, test } from "bun:test"
import { createRandom } from "../../engine/random"
import { recognize } from "../../engine/recognition"
import { alphabet } from "./cipher"
import { givierge } from "./history"
import { arsenal, createMessage, families, firstEra, measure, telegram } from "./index"
import type { CipherStep } from "./legacy-steps"
import { inventFromSteps } from "./legacy-steps.fixtures"

function invention(step: CipherStep, seed = 0) {
    const result = inventFromSteps(telegram, [step], { seed })
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    return result.invention
}

test.each([3, -8, 25])("recovers the telegram under Caesar shift %i", (by) => {
    expect(arsenal.attack(invention({ kind: "shift", by }), firstEra)).toMatchObject({
        kind: "broken",
        technique: { id: "letter-counting" },
        evidence: { plaintext: telegram.letters }
    })
})

const substitutions = [
    "OKSJQDFYPXENVLHZCWRTMIAUBG",
    "EBQSYLZMCGDRKPATWIXFUVOJHN",
    "PEIJQFBAXDWCKZNRVGYSHLOMUT"
]

test.each(substitutions)("recovers the telegram under substitution %s", (mapping) => {
    const subject = invention({ kind: "substitution", mapping }, 123)
    const result = arsenal.attack(subject, firstEra)
    expect(result).toMatchObject({
        kind: "broken",
        technique: { id: "letter-counting" },
        evidence: { plaintext: telegram.letters }
    })
    if (result.kind === "broken" && result.evidence.kind === "letter-counting") {
        const { symbol, count, firstGuess, matchedTo } = result.evidence.frequency
        expect(subject.ciphertext.split(symbol)).toHaveLength(count + 1)
        expect(firstGuess).toBe("E")
        expect(mapping[alphabet.indexOf(matchedTo)]).toBe(symbol)
    }
})

test.each([
    "KEY",
    "LEMON",
    "ORANGE"
])("only the 1863 adversary cracks Bellaso with %s", (keyword) => {
    const subject = invention({ kind: "repeating-key", keyword })
    expect(arsenal.attack(subject, firstEra)).toMatchObject({
        kind: "survived",
        nextThreat: { id: "kasiski", year: 1863 }
    })
    expect(arsenal.attack(subject, 1862)).toMatchObject({ kind: "survived" })
    const result = arsenal.attack(subject, 1863)
    expect(result).toMatchObject({
        kind: "broken",
        technique: { id: "kasiski" },
        evidence: { plaintext: telegram.letters, period: keyword.length }
    })
    if (result.kind === "broken" && result.evidence.kind === "kasiski") {
        expect(result.evidence.repeats.length).toBeGreaterThan(0)
        for (const { chunk, spacing } of result.evidence.repeats) {
            expect(spacing % keyword.length).toBe(0)
            expect(
                [...subject.ciphertext.matchAll(new RegExp(chunk, "g"))].some(({ index }) =>
                    subject.ciphertext.startsWith(chunk, index + spacing)
                )
            ).toBe(true)
        }
    }
})

test("a fresh pad survives every technique and measures one key letter per message letter", () => {
    // Deterministic fixture for the demo engine's test, with no real secrets.
    const random = createRandom(27)
    const key = Array.from(telegram.letters, () => alphabet[random.int(26)]).join("")
    const subject = invention({ kind: "one-time-pad", key })
    expect(subject.behavior.kind).toBe("aperiodic")
    expect(recognize(subject, families)).toMatchObject({ family: { id: "one-time-pad" } })
    expect(measure(subject)).toMatchObject([{ value: 355 }, { id: "key-length", value: 355 }])
    expect(arsenal.attack(subject, 3000)).toEqual({
        kind: "survived",
        tried: arsenal.techniques,
        nextThreat: undefined
    })
})

test.each([
    "X",
    "QUEENLY",
    "WASHINGTON"
])("recovers the telegram under autokey primer %s", (keyword) => {
    const subject = invention({ kind: "autokey", keyword })
    expect(arsenal.attack(subject, 1924)).toMatchObject({
        kind: "survived",
        tried: arsenal.knownAt(1924),
        nextThreat: { id: "autokey", year: 1925 }
    })
    expect(arsenal.attack(subject, 1925)).toMatchObject({
        kind: "broken",
        technique: { ...givierge, id: "autokey", year: 1925 },
        evidence: { kind: "autokey", primer: keyword, plaintext: telegram.letters }
    })
})

test("a plausible plaintext guess still needs to match the whole original message", () => {
    const result = createMessage("Z".repeat(telegram.letters.length))
    if (result.kind !== "valid") {
        throw new Error("The test needs a validated message.")
    }
    const subject = inventFromSteps(result.message, [{ kind: "autokey", keyword: "KEY" }])
    if (subject.kind !== "valid") {
        throw new Error(subject.reason)
    }
    expect(arsenal.attack(subject.invention, 1925).kind).toBe("survived")
})

test("replaying the same invention and seed yields identical evidence", () => {
    const run = () =>
        arsenal.attack(
            invention({ kind: "substitution", mapping: substitutions[0] as string }, 7),
            firstEra
        )
    const first = run()
    expect(first.kind).toBe("broken")
    expect(run()).toEqual(first)
})
