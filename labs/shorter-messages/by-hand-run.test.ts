import { describe, expect, it } from "bun:test"
import { transition } from "../../engine/flow"
import { firstEra } from "./index"
import type { CodeTable } from "./sardinas-patterson"
import {
    type CompressionFound,
    type CompressionOutcome,
    judge,
    nextAttackLabel,
    passedEveryAttack,
    survivalNote
} from "./verdict"

type Verdict = ReturnType<typeof transition<CompressionOutcome, CompressionFound>>

// What a learner plausibly types: the shortest codes for the commonest letters. Not decodable.
const SHORT_FOR_COMMON: CodeTable = {
    E: "0",
    T: "1",
    A: "00",
    O: "01",
    I: "10",
    N: "11",
    S: "000",
    R: "001"
}
// The second try: every letter gets 3 bits, so nothing is ambiguous, but E costs as much as S.
const THREE_BITS: CodeTable = {
    E: "000",
    T: "001",
    A: "010",
    O: "011",
    I: "100",
    N: "101",
    S: "110",
    R: "111"
}
// The third try: common letters get 2 bits and rare ones 3 or 4, with no code starting another.
const SHORTER: CodeTable = {
    E: "00",
    R: "010",
    O: "011",
    A: "100",
    N: "101",
    T: "110",
    S: "1110",
    I: "1111"
}

function judged(table: CodeTable, era: number) {
    const verdict = judge(table, era)
    if (verdict.kind !== "judged") throw new Error(verdict.reason)
    return verdict
}

describe("one complete by-hand run", () => {
    it("breaks an ambiguous table with two readings of the same bits, then guides it to a pass", () => {
        // 1. The first Send happens in 1844, before anyone had an attack. Nothing breaks it yet.
        const first = judged(SHORT_FOR_COMMON, firstEra)
        expect(first.outcome.kind).toBe("survived")
        expect(first.invention.uniquelyDecodable).toBe(false)
        expect(first.invention.totalBits).toBe(455)
        expect(passedEveryAttack(first.outcome)).toBe(false)

        // 2. It keeps surviving until the era of the attack that finds a collision.
        const second = judged(SHORT_FOR_COMMON, 1952)
        expect(second.outcome.kind).toBe("survived")
        expect(passedEveryAttack(second.outcome)).toBe(false)

        // 3. In 1953 the adversary finds two messages with identical bits.
        const broken = judged(SHORT_FOR_COMMON, 1953)
        if (broken.outcome.kind !== "broken") throw new Error("expected a collision")
        expect(broken.outcome.technique.id).toBe("ambiguity")
        expect(broken.outcome.evidence).toEqual({
            kind: "ambiguous",
            bits: "00",
            firstMessage: "A",
            secondMessage: "EE"
        })
        // A judge can check by eye: A → 00, and E → 0 twice → 00.
        expect(SHORT_FOR_COMMON.A).toBe("00")
        expect((SHORT_FOR_COMMON.E ?? "").repeat(2)).toBe("00")

        // 4. "Repair it" goes back to inventing in the same era and keeps the table.
        const judgedState = {
            stage: "judged" as const,
            era: 1953,
            attempts: 1,
            outcome: broken.outcome,
            found: broken.found
        }
        const repaired = transition(judgedState, { type: "repair" }) as Extract<
            Verdict,
            { ok: true }
        >
        expect(repaired.state).toEqual({ stage: "inventing", era: 1953, attempts: 1 })

        // 5. Revised to 3 bits each: readable, but the shortness comparison breaks it.
        const fixed = judged(THREE_BITS, 1953)
        if (fixed.outcome.kind !== "broken") throw new Error("expected the length comparison")
        expect(fixed.outcome.technique.id).toBe("optimality")
        expect(fixed.invention.uniquelyDecodable).toBe(true)
        expect(fixed.outcome.evidence).toMatchObject({
            kind: "not-optimal",
            yourBits: 738,
            optimalBits: 734,
            wastedBits: 4
        })
        expect(passedEveryAttack(fixed.outcome)).toBe(false)

        // 6. Revised again: 734 bits, the fewest possible. It passes every attack.
        const passed = judged(SHORTER, 1953)
        expect(passed.outcome.kind).toBe("survived")
        expect(passedEveryAttack(passed.outcome)).toBe(true)
        expect(passed.invention.totalBits).toBe(734)
        expect(passed.invention.optimalBits).toBe(734)
        expect(passed.found.kind === "recognized" && passed.found.family.id).toBe("huffman")
    })

    it("only shows what history called the code once every attack has failed", () => {
        // Readable but not shortest: no predecessor card, even in 1844 when it still survives.
        expect(passedEveryAttack(judged(THREE_BITS, firstEra).outcome)).toBe(false)
        expect(passedEveryAttack(judged(THREE_BITS, 1952).outcome)).toBe(false)
        // The shortest code in 1844 still has attacks coming.
        expect(passedEveryAttack(judged(SHORTER, firstEra).outcome)).toBe(false)
        expect(passedEveryAttack(judged(SHORTER, 1952).outcome)).toBe(false)
    })

    it("refuses an incomplete table with a reason instead of judging it", () => {
        const verdict = judge({ E: "0" }, firstEra)
        expect(verdict).toEqual({ kind: "invalid", reason: "Give T a code made of 0s and 1s." })
    })

    it("labels the next attack by what happens, never as a chance to shorten", () => {
        for (const table of [SHORT_FOR_COMMON, THREE_BITS, SHORTER]) {
            for (const era of [firstEra, 1952]) {
                const { outcome, invention } = judged(table, era)
                if (outcome.kind !== "survived" || !outcome.nextThreat) continue
                const label = nextAttackLabel(outcome.nextThreat)
                expect(label.toLowerCase()).not.toContain("short")
                expect(label).toBe(`Send it to the next attack (${outcome.nextThreat.year})`)
                // The code that already is the shortest possible gets the same honest label.
                if (invention.totalBits === invention.optimalBits) {
                    expect(label.toLowerCase()).not.toContain("short")
                }
            }
        }
        expect(judged(SHORTER, firstEra).invention.totalBits).toBe(734)
    })

    it("says what was tried on a code that survives, so a repeat screen is not a new test", () => {
        const early = judged(SHORT_FOR_COMMON, firstEra)
        const later = judged(SHORT_FOR_COMMON, 1952)
        if (early.outcome.kind !== "survived" || later.outcome.kind !== "survived")
            throw new Error("setup")
        expect(survivalNote(early.invention, early.outcome, firstEra)).toBe(
            "No attack had been published by 1844, so nothing was tried on your code."
        )
        expect(survivalNote(later.invention, later.outcome, 1952)).toBe(
            "Tried on your code: a length check. It passed. No one has a test for mixed-up messages yet."
        )
        const done = judged(SHORTER, 1953)
        if (done.outcome.kind !== "survived") throw new Error("setup")
        expect(survivalNote(done.invention, done.outcome, 1953)).toBe(
            "Tried on your code: a length check and finding two messages with the same code. It passed every one."
        )
    })
})
