import { expect, test } from "bun:test"
import { mergeQrReadings } from "./readings"
import { check, count, extend, repeat, resend, rule, table } from "./rule.fixtures"
import { checkOnes } from "./table"

test("two ways of saying one rule are one reading", () => {
    const merged = mergeQrReadings([
        extend(resend(2)),
        extend(check([0]), check([1]), check([2]), check([3])),
        extend(...[0, 1, 2, 3].map((i) => table(...checkOnes([i], "odd"))))
    ])
    expect(merged).toHaveLength(1)
    expect(merged[0]?.friend).toEqual({ kind: "readable" })
})

test("each bit three times and the whole message three times stay two readings", () => {
    const each = extend(repeat(3))
    const whole = extend(resend(3))
    expect(mergeQrReadings([each, whole]).map((r) => r.rule)).toEqual([each, whole])
})

test("a reading the friend can't undo is kept and marked", () => {
    expect(mergeQrReadings([rule("empty", count())])[0]?.friend.kind).toBe("collision")
})
