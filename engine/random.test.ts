import { describe, expect, test } from "bun:test"
import { createRandom } from "./random"

describe("createRandom", () => {
    test("the same seed gives the same sequence", () => {
        const a = createRandom(42)
        const b = createRandom(42)
        const first = Array.from({ length: 5 }, () => a.next())
        const second = Array.from({ length: 5 }, () => b.next())
        expect(first).toEqual(second)
    })

    test("shuffle keeps every element and leaves the input alone", () => {
        const input = ["A", "B", "C", "D", "E"]
        const shuffled = createRandom(9).shuffle(input)
        expect(shuffled.toSorted()).toEqual(input)
        expect(input).toEqual(["A", "B", "C", "D", "E"])
    })
})
