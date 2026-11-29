import { describe, expect, test } from "bun:test"
import { createRandom } from "./random"
import { firstFailing, hillClimb, sequencesBySize } from "./search"

describe("sequencesBySize", () => {
    test("lists shortest first, then in alphabet order", () => {
        const all = [...sequencesBySize(["a", "b"], 2)].map((sequence) => sequence.join(""))
        expect(all).toEqual(["a", "b", "aa", "ab", "ba", "bb"])
    })

    test("produces alphabet^length sequences per length", () => {
        const all = [...sequencesBySize([0, 1, 2], 3, 3)]
        expect(all.length).toBe(27)
    })
})

describe("firstFailing", () => {
    test("returns a smallest failure when cases come smallest first", () => {
        // The smallest string over {a,b} containing "bb".
        const result = firstFailing(sequencesBySize(["a", "b"], 4), (sequence) =>
            sequence.join("").includes("bb")
        )
        expect(result).toEqual({ kind: "found", failing: ["b", "b"], checked: 6 })
    })

    test("says whether every case was tried", () => {
        expect(firstFailing([1, 2, 3], () => false)).toEqual({
            kind: "none",
            checked: 3,
            exhausted: true
        })
        expect(firstFailing([1, 2, 3], () => false, 2)).toEqual({
            kind: "none",
            checked: 2,
            exhausted: false
        })
    })
})

describe("hillClimb", () => {
    test("finds the peak of a simple landscape", () => {
        // Maximize 100 - (x - 37)^2 over integers by stepping left or right.
        const climbed = hillClimb({
            random: createRandom(5),
            start: (random) => random.int(100),
            tweak: (x, random) => x + (random.next() < 0.5 ? -1 : 1),
            score: (x) => 100 - (x - 37) ** 2,
            restarts: 3,
            patience: 20
        })
        expect(climbed.best).toBe(37)
        expect(climbed.score).toBe(100)
        expect(climbed.evaluations).toBeGreaterThan(3)
    })

    test("is deterministic for a given seed", () => {
        const run = () =>
            hillClimb({
                random: createRandom(11),
                start: (random) => random.int(1000),
                tweak: (x, random) => x + random.int(21) - 10,
                score: (x) => -Math.abs(x - 500),
                restarts: 2,
                patience: 15
            })
        expect(run()).toEqual(run())
    })
})

test("search bounds reject invalid limits and never pull an extra candidate", () => {
    for (const limit of [-1, 0.5, NaN, -Infinity]) {
        expect(() => firstFailing([], () => false, limit)).toThrow(RangeError)
    }
    let pulled = 0
    function* cases() {
        while (true) {
            pulled++
            yield pulled
        }
    }
    expect(firstFailing(cases(), () => false, 0).checked).toBe(0)
    expect(pulled).toBe(0)
    expect(firstFailing(cases(), () => false, 2).checked).toBe(2)
    expect(pulled).toBe(2)
})
