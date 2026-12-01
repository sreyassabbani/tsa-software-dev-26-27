import { expect, test } from "bun:test"
import { findUnevenWindows } from "./windows"

test("finds concrete unequal stretches, including on a loop", () => {
    const pattern = [
        true,
        false,
        true,
        false,
        true,
        false,
        false,
        true,
        false,
        false,
        true,
        false,
        false
    ]
    const result = findUnevenWindows(pattern)
    expect(result).toBeDefined()
    if (!result) throw new Error("expected uneven windows")
    const count = (start: number) =>
        Array.from(
            { length: result.length },
            (_, i) => pattern[(start + i) % pattern.length]
        ).filter(Boolean).length
    expect(count(result.first.start)).toBe(result.first.count)
    expect(count(result.second.start)).toBe(result.second.count)
    expect(Math.abs(result.first.count - result.second.count)).toBeGreaterThan(1)
    expect(findUnevenWindows(pattern)).toEqual(result)
})

test("accepts evenly spaced claps and checks across the boundary", () => {
    expect(findUnevenWindows([true, false, false, true, false, false, true, false])).toBeUndefined()
    expect(findUnevenWindows([true, true, false, false, false, false, false, true])).toBeDefined()
})
