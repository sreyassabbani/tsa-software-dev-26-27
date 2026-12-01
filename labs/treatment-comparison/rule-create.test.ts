import { expect, test } from "bun:test"
import { describeTreatmentRule } from "./describe"
import { createTreatmentRule } from "./rule-create"

test("validates and copies the learner's steps", () => {
    const positions = [0, 2, 4, 6]
    const result = createTreatmentRule({ separate: false, order: "shuffle", positions })
    expect(result.kind).toBe("valid")
    if (result.kind !== "valid") throw new Error("Expected valid rule")
    positions.push(7)
    expect(result.rule.positions).toEqual([0, 2, 4, 6])
    expect(describeTreatmentRule(result.rule)).toContain("1, 3, 5, 7")
    expect(createTreatmentRule({ separate: false, order: "arrival", positions: [0, 0] }).kind).toBe(
        "invalid"
    )
    expect(createTreatmentRule({ separate: false, order: "arrival" })).toEqual({
        kind: "invalid",
        detail: "positions"
    })
    expect(
        createTreatmentRule({ separate: false, order: "arrival", positions: [0], extra: true }).kind
    ).toBe("invalid")
})
