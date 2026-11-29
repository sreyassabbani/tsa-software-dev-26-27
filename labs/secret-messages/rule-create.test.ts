import { describe, expect, test } from "bun:test"
import {
    backwards,
    climb,
    columns,
    extras,
    fixed,
    keyword,
    move,
    randomKey,
    replace,
    rule,
    symbols
} from "./rule.fixtures"
import { createRule } from "./rule-create"

const context = { letters: 20, pad: "ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ" }
const make = (...steps: unknown[]) => createRule({ steps }, context)

describe("createRule", () => {
    test("normalizes amounts, letter case and tables", () => {
        expect(rule(fixed(-3)).steps).toEqual([{ kind: "move", amount: { kind: "fixed", by: 23 } }])
        expect(rule(climb("message", 4, 26)).steps).toEqual([
            { kind: "move", amount: { kind: "fixed", by: 4 } }
        ])
        expect(rule(keyword("lemon")).steps).toMatchObject([{ amount: { keyword: "LEMON" } }])
        expect(rule(replace({ e: "a", b: "B", a: "e" })).steps).toEqual([
            {
                kind: "replace",
                table: [
                    { from: "A", to: "E" },
                    { from: "E", to: "A" }
                ]
            }
        ])
    })

    test("a valid rule is plain data that validates to itself", () => {
        const first = rule(fixed(3), randomKey, columns(4), extras(2), symbols)
        const stored = JSON.parse(JSON.stringify(first))
        const again = createRule(stored, { letters: 355 })
        expect(again).toEqual({ kind: "valid", rule: first })
    })

    test("random keys use fresh edge letters, one stretch each, and cover extra letters", () => {
        const made = createRule({ steps: [randomKey, randomKey] }, { letters: 4, pad: "ABCDEFGH" })
        expect(made).toMatchObject({
            kind: "valid",
            rule: { steps: [{ amount: { key: "ABCD" } }, { amount: { key: "EFGH" } }] }
        })
        expect(createRule({ steps: [randomKey] }, { letters: 4 }).kind).toBe("invalid")
        expect(createRule({ steps: [randomKey] }, { letters: 4, pad: "AB" }).kind).toBe("invalid")
        // After one extra letter per letter the key has to be twice as long.
        const short = move({ kind: "pad", key: "ABCD" })
        expect(createRule({ steps: [extras(1), short] }, { letters: 4 }).kind).toBe("invalid")
    })

    test.each([
        [fixed(1.5), "shift-amount"],
        [move({ kind: "fixed", by: null }), "shift-amount"],
        [keyword(""), "keyword"],
        [keyword("A".repeat(33)), "keyword"],
        [move({ kind: "position", from: "line", start: 1, step: 1 }), "which-position"],
        [columns(1), "column-count"],
        [columns(13), "column-count"],
        [extras(0), "decoy-spacing"],
        [extras(9), "decoy-spacing"],
        [extras(3, ""), "decoy-letters"],
        [replace({}), "letters-table"],
        [replace({ A: "A" }), "letters-table"]
    ])("asks about the missing detail in %o", (step, detail) => {
        expect(make(step)).toMatchObject({ kind: "invalid", detail, stepIndex: 0 })
    })

    test.each([
        [null],
        [{ steps: "backwards" }],
        [{ steps: [] }],
        [{ steps: Array(7).fill(backwards) }],
        [{ steps: [{ kind: "magic" }] }],
        [{ steps: [{ ...backwards, onlyVowels: true }] }],
        [{ steps: [backwards], note: "trust me" }],
        [{ steps: [replace({ A: "two words" })] }],
        [{ steps: [replace({ A: "123" })] }],
        [
            {
                steps: [
                    {
                        kind: "replace",
                        table: [
                            { from: "A", to: "B" },
                            { from: "A", to: "C" }
                        ]
                    }
                ]
            }
        ],
        [{ steps: [symbols, fixed(1)] }],
        [{ steps: [replace({ A: "*" }), backwards] }],
        [{ steps: [extras(1), extras(1), extras(1)] }]
    ])("refuses %o with a reason", (input) => {
        const made = createRule(input, context)
        expect(made.kind).toBe("invalid")
        if (made.kind === "invalid") expect(made.reason.length).toBeGreaterThan(10)
    })

    test("a rule is a frozen copy that later changes to its input can't reach", () => {
        const step = { kind: "move", amount: { kind: "fixed", by: 3 } }
        const input = { steps: [step] }
        const made = createRule(input, { letters: 10 })
        step.amount.by = 9
        input.steps.push(step)
        if (made.kind !== "valid") throw new Error(made.reason)
        expect(made.rule.steps).toEqual([{ kind: "move", amount: { kind: "fixed", by: 3 } }])
        expect(Object.isFrozen(made.rule.steps)).toBe(true)
        expect(Object.isFrozen(made.rule.steps[0])).toBe(true)
    })

    test("names the step that was refused", () => {
        expect(make(backwards, columns(40))).toMatchObject({ stepIndex: 1 })
    })
})
