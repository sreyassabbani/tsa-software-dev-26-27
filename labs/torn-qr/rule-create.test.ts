import { expect, test } from "bun:test"
import { createQrRule } from "./rule-create"
import { check, count, repeat, resend, table, threeChecks } from "./rule.fixtures"
import { checkOnes } from "./table"

const make = (steps: unknown, starts: unknown = "message") => createQrRule({ starts, steps })
const detail = (result: ReturnType<typeof createQrRule>) =>
    result.kind === "invalid" ? (result.detail ?? "none") : "valid"

test("accepts its own rules again, unchanged", () => {
    const made = make([repeat(2), ...threeChecks, count([0, 1]), table("0000", "0111")])
    if (made.kind !== "valid") throw new Error(made.reason)
    expect(createQrRule(JSON.parse(JSON.stringify(made.rule)))).toEqual(made)
    expect(Object.isFrozen(made.rule.steps)).toBe(true)
})

test("rewrites a list of messages as the simplest step that means the same", () => {
    const rewritten = (ones: readonly string[]) => {
        const made = make([table(...ones)])
        return made.kind === "valid" ? made.rule.steps[0] : undefined
    }
    expect(rewritten(checkOnes([2], "odd"))).toEqual({
        kind: "check-bit",
        covers: [2],
        when: "odd"
    })
    expect(rewritten(checkOnes([0, 3], "even"))).toEqual({
        kind: "check-bit",
        covers: [0, 3],
        when: "even"
    })
    expect(rewritten(["0011", "0000", "0000"])).toEqual({
        kind: "table-bit",
        ones: ["0000", "0011"]
    })
})

test("sorts the covered bits", () => {
    const made = make([check([3, 0])])
    expect(made.kind === "valid" && made.rule.steps[0]).toMatchObject({ covers: [0, 3] })
})

test("each gap names the question to ask", () => {
    expect(detail(make([repeat(1)]))).toBe("repeat-count")
    expect(detail(make([{ kind: "resend", times: 2 }]))).toBe("repeat-order")
    expect(detail(make([check([])]))).toBe("which-bits")
    expect(detail(make([check([4])]))).toBe("which-bits")
    expect(detail(make([check([1, 1])]))).toBe("which-bits")
    expect(detail(make([check([1], "sometimes")]))).toBe("bit-meaning")
    expect(detail(make([table("12")]))).toBe("bit-meaning")
    expect(detail(make([], "empty"))).toBe("what-to-send")
    expect(detail(make([repeat(2)], "empty"))).toBe("what-to-send")
})

test("keeps what is sent to 24 bits", () => {
    expect(make([repeat(5)]).kind).toBe("valid")
    expect(make([repeat(5), check([0]), check([1]), check([2]), check([3])]).kind).toBe("valid")
    expect(make([repeat(5), resend(2)]).kind).toBe("invalid")
    expect(make(Array(21).fill(check([0]))).kind).toBe("invalid")
    expect(make(Array(1000).fill(check([0]))).kind).toBe("invalid")
})

test("refuses data it doesn't understand instead of dropping part of it", () => {
    for (const input of [
        null,
        "send it twice",
        { starts: "message" },
        { starts: "message", steps: [], verdict: "unbreakable" },
        { starts: "message", steps: [{ kind: "repeat", times: 2, also: true }] },
        { starts: "message", steps: [{ kind: "magic" }] },
        { starts: "message", steps: [null] }
    ]) {
        expect(createQrRule(input).kind).toBe("invalid")
    }
})
