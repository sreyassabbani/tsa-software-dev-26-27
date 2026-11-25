import { describe, expect, test } from "bun:test"
import { countOccurrences, indexOfCoincidence, rankCounts, sumCounts } from "./counting"

describe("countOccurrences", () => {
    test("counts in first-seen order", () => {
        const counts = countOccurrences("BANANA")
        expect([...counts.entries()]).toEqual([
            ["B", 1],
            ["A", 3],
            ["N", 2]
        ])
        expect(sumCounts(counts)).toBe(6)
    })
})

describe("rankCounts", () => {
    test("sorts most common first, keeps first-seen order on ties, and gives shares", () => {
        const ranked = rankCounts(countOccurrences("ABBCC"))
        expect(ranked.map((entry) => entry.item)).toEqual(["B", "C", "A"])
        expect(ranked[0]?.share).toBeCloseTo(0.4)
    })
})

describe("indexOfCoincidence", () => {
    test("matches the formula on a small case", () => {
        // AAB: pairs (A,A) = 2·1 = 2 out of 3·2 = 6 ordered pairs.
        expect(indexOfCoincidence(countOccurrences("AAB"))).toBeCloseTo(1 / 3)
    })

    test("is 1 when every item is the same and 0 when all differ", () => {
        expect(indexOfCoincidence(countOccurrences("EEEE"))).toBe(1)
        expect(indexOfCoincidence(countOccurrences("ABCD"))).toBe(0)
    })

    test("English text scores well above uniformly random letters", () => {
        const english =
            "it was the best of times it was the worst of times it was the age of wisdom it was the age of foolishness"
        const letters = [...english.replace(/[^a-z]/g, "")]
        const uniform = [..."abcdefghijklmnopqrstuvwxyz".repeat(4)]
        expect(indexOfCoincidence(countOccurrences(letters))).toBeGreaterThan(0.06)
        expect(indexOfCoincidence(countOccurrences(uniform))).toBeLessThan(0.04)
    })
})
