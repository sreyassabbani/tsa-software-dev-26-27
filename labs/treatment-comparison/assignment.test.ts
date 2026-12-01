import { describe, expect, test } from "bun:test"
import { assign } from "./assignment"
import { evaluate } from "./evaluate"

const people = Array.from({ length: 8 }, (_, i) => ({
    id: String(i),
    category: i < 4 ? "low" : "high"
}))
const rule = { separate: false, order: "arrival", positions: [4, 5, 6, 7] } as const

describe("treatment assignment", () => {
    test("shows a misleading estimate without changing the modeled effect", () => {
        const assignment = assign(people, rule, 1)
        if (assignment.kind !== "assigned") throw new Error(assignment.reason)
        const outcomes = Object.fromEntries(
            people.map((p, i) => [p.id, { usual: i < 4 ? 2 : 8, treatment: i < 4 ? 2 : 8 }])
        )
        expect(evaluate(assignment, outcomes)).toMatchObject({ estimate: 6, trueDifference: 0 })
        expect(assign(people, rule, 1)).toEqual(assignment)
    })
    test("rejects unequal groups and repeats a seeded shuffle", () => {
        expect(assign(people, { ...rule, positions: [0] }, 1).kind).toBe("invalid")
        const shuffled = { ...rule, order: "shuffle" } as const
        expect(assign(people, shuffled, 42)).toEqual(assign(people, shuffled, 42))
    })
})
