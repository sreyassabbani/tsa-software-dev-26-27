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

test("sample orders expose misleading estimates and sorting is deterministic", async () => {
    const { sampleOrder, sampleOutcomes } = await import("./sample")
    const first = { separate: false, order: "arrival", positions: [0, 1, 2, 3] } as const
    const highFirst = assign(sampleOrder("EFGHABCD"), first, 1)
    const lowFirst = assign(sampleOrder("ABCDEFGH"), first, 1)
    if (highFirst.kind !== "assigned" || lowFirst.kind !== "assigned") throw new Error("assignment")
    expect(evaluate(highFirst, sampleOutcomes(0))).toMatchObject({ estimate: 6, trueDifference: 0 })
    expect(evaluate(lowFirst, sampleOutcomes(1))).toMatchObject({ estimate: -5, trueDifference: 1 })
    const sorted = assign(sampleOrder("HGFEDCBA"), { ...first, order: "id" }, 1)
    expect(sorted.kind === "assigned" && sorted.treatment).toEqual(["D", "C", "B", "A"])
    const categories = assign(sampleOrder("EAFBGCHD"), { ...first, order: "category" }, 1)
    expect(categories.kind === "assigned" && categories.treatment).toEqual(["E", "F", "G", "H"])
})
