import { expect, test } from "bun:test"
import { formatBits, type Word4 } from "./code"
import { buildCodebook, encodeWord, traceWord } from "./encode"
import { check, count, extend, repeat, resend, rule, table } from "./rule.fixtures"

const word: Word4 = [1, 0, 1, 1]
const sent = (made: Parameters<typeof encodeWord>[1]) => formatBits(encodeWord(word, made))

test("each step does what it says to 1011", () => {
    expect(sent(extend())).toBe("1011")
    expect(sent(extend(repeat(3)))).toBe("111000111111")
    expect(sent(extend(resend(3)))).toBe("101110111011")
    expect(sent(extend(resend(2, "backwards")))).toBe("10111101")
    expect(sent(extend(check([0, 1, 2, 3])))).toBe("10111")
    expect(sent(extend(check([0, 1, 2, 3], "even")))).toBe("10110")
    expect(sent(extend(check([1])))).toBe("10110")
    expect(sent(extend(count()))).toBe("1011011")
    expect(sent(extend(count([0, 2])))).toBe("101110")
    expect(sent(extend(count([1])))).toBe("10110")
    expect(sent(extend(table("1011", "0000", "0011")))).toBe("10111")
    expect(sent(rule("empty", check([3]), check([0])))).toBe("11")
})

test("steps run in order, so a later repeat copies an earlier extra bit", () => {
    expect(sent(extend(check([0, 1, 2, 3]), resend(2)))).toBe("1011110111")
    expect(sent(extend(resend(2), check([0, 1, 2, 3])))).toBe("101110111")
})

test("only the first copy of each message bit counts as the message", () => {
    const trace = traceWord(word, extend(repeat(2), check([0])))
    expect(trace.map(({ added }) => added)).toEqual([
        false,
        true,
        false,
        true,
        false,
        true,
        false,
        true,
        true
    ])
    expect(traceWord(word, rule("empty", check([0])))[0]?.added).toBe(true)
})

test("a codebook has one entry per message and the same rule always gives the same one", () => {
    const made = extend(count())
    expect(buildCodebook(made)).toHaveLength(16)
    expect(buildCodebook(made)).toEqual(buildCodebook(made))
})
