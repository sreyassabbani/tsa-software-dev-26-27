import { expect, test } from "bun:test"
import { formatBits, parseBits, type Word4 } from "./code"
import { encodeWord } from "./encode"
import { exampleMessages } from "./infer"
import { explains, fitCount, fitPosition, wholePatterns } from "./infer-fit"
import { count, extend, repeat } from "./rule.fixtures"
import { bitGroups, checkOnes } from "./table"

const examplesFor = (made: Parameters<typeof encodeWord>[1], n: number) =>
    exampleMessages.slice(0, n).map((message) => ({
        message,
        sent: formatBits(encodeWord(parseBits(message) as unknown as Word4, made))
    }))

test("the first five messages tell all 32 odd-or-even rules apart", () => {
    const first = exampleMessages.slice(0, 5)
    const tables = bitGroups.flatMap((g) => [checkOnes(g, "odd"), checkOnes(g, "even")])
    tables.push([], [...exampleMessages])
    const seen = tables.map((ones) => first.map((m) => (ones.includes(m) ? 1 : 0)).join(""))
    expect(new Set(seen).size).toBe(32)
})

test("asks for all 16 messages once each", () => {
    expect(new Set(exampleMessages).size).toBe(16)
})

test("fits a position to exactly one rule after five messages", () => {
    const examples = [{ message: "", ones: checkOnes([0, 1, 3], "odd") }].flatMap(({ ones }) =>
        exampleMessages
            .slice(0, 5)
            .map((message) => ({ message, sent: ones.includes(message) ? "1" : "0" }))
    )
    expect(fitPosition(examples, 0)).toEqual([checkOnes([0, 1, 3], "odd")])
})

test("finds a pattern across the whole string", () => {
    const made = extend(repeat(2))
    expect(wholePatterns(examplesFor(made, 2))).toEqual([made])
    expect(explains(made, examplesFor(extend(repeat(3)), 2))).toBe(false)
})

test("finds a run of bits that counts the 1s", () => {
    const examples = examplesFor(extend(count()), 6)
    const simple = Array.from({ length: 7 }, (_, i) => fitPosition(examples, i))
    expect(fitCount(examples, 4, simple)).toEqual({
        step: { kind: "count", covers: [0, 1, 2, 3] },
        width: 3
    })
    expect(fitCount(examples, 0, simple)).toBeUndefined()
})
