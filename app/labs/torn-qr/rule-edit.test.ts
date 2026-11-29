import { expect, test } from "bun:test"
import { check, extend, repeat, rule } from "@/labs/torn-qr/rule.fixtures"
import { removeStep, replaceStep, toggle } from "./rule-edit"

test("changes one value and checks the result", () => {
    const made = replaceStep(extend(repeat(2), check([0])), 0, { kind: "repeat", times: 3 })
    expect(made.kind === "valid" && made.rule.steps).toHaveLength(2)
    const empty = replaceStep(extend(check([0])), 0, {
        kind: "check-bit",
        covers: [],
        when: "odd"
    })
    expect(empty.kind).toBe("invalid")
})

test("removes a step, unless nothing would be left to send", () => {
    expect(removeStep(extend(check([0])), 0).kind).toBe("valid")
    expect(removeStep(rule("empty", check([0])), 0).kind).toBe("invalid")
})

test("toggles a value in a list", () => {
    expect(toggle([0, 1], 1)).toEqual([0])
    expect(toggle([0], 1)).toEqual([0, 1])
})
