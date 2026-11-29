import { expect, test } from "bun:test"
import { createInvention, type QrInvention } from "./invention"
import type { QrRule } from "./rule"
import { check, count, extend, repeat, table } from "./rule.fixtures"
import { copiesEach, messagePlus, sentPositions } from "./sent-bits"

function built(made: QrRule): QrInvention {
    const result = createInvention(made)
    if (result.kind !== "valid") throw new Error(result.reason)
    return result.invention
}

test("reads what each position looks at, however the rule was written", () => {
    const positions = sentPositions(built(extend(check([0, 2], "even"), table("1111"))))
    expect(positions).toBeUndefined()
    expect(sentPositions(built(extend(check([0, 2], "even"))))?.at(-1)).toEqual({
        covers: [0, 2],
        flipped: true
    })
    // The lowest digit of a count is the odd count; the others follow no such rule.
    expect(sentPositions(built(extend(count([0, 1]))))).toBeUndefined()
})

test("counts plain copies", () => {
    expect(copiesEach(built(extend(repeat(3))), 3)).toBe(true)
    expect(copiesEach(built(extend(repeat(3))), 5)).toBe(false)
})

test("wants a square, not just four pairs", () => {
    const square = [check([0, 1]), check([2, 3]), check([0, 2]), check([1, 3])]
    expect(messagePlus(built(extend(...square)), 4, 2)).toBe(true)
    const fan = [check([0, 1]), check([0, 2]), check([0, 3]), check([1, 2])]
    expect(messagePlus(built(extend(...fan)), 4, 2)).toBe(false)
})
