import { describe, expect, test } from "bun:test"
import { arsenal } from "./arsenal"
import { assign } from "./assignment"
import { runBranch } from "./branches"
import { checks, rerun, runCheck, support } from "./checks"
import { describeTreatmentRule } from "./describe"
import { evaluate } from "./evaluate"
import { recognize } from "./families"
import { methodNames } from "./method-names.fixtures"
import { samplePeople } from "./sample"

const first = { separate: false, order: "arrival", positions: [0, 1, 2, 3] } as const
const shuffle = { ...first, order: "shuffle" } as const
const balanced = { separate: true, order: "shuffle", positions: [0, 1] } as const

describe("treatment comparison", () => {
    test("arrival imbalance reverses and invents an effect", () => {
        const a = assign(checks[0].people, first, 0)
        const b = assign(checks[2].people, first, 0)
        if (a.kind !== "assigned" || b.kind !== "assigned") throw new Error("invalid")
        expect(evaluate(a, checks[0].outcomes).estimate).toBe(6)
        expect(evaluate(b, checks[2].outcomes).estimate).toBe(-5)
    })
    test("shuffle support and witness are deterministic", () => {
        const result = runCheck(shuffle, checks[0])
        expect(result).toEqual(runCheck(shuffle, checks[0]))
        if (result.kind !== "checked") throw new Error("invalid")
        expect(result.supportSize).toBe(70)
        expect(result.expectedSquaredError).toBeCloseTo(36 / 7)
        expect(result.witness.kind).toBe("assigned")
        expect(rerun(balanced).every((r) => r.kind === "checked" && r.passed)).toBe(true)
    })
    test("recognition distinguishes fixed and chance", () => {
        expect(support(samplePeople, balanced)).toHaveLength(36)
        expect(recognize(balanced)).toBe("restricted-randomization")
        expect(recognize({ ...balanced, order: "arrival" })).toBe("fixed-balanced")
        expect(recognize(first)).toBe("unbalanced")
    })
    test("alternating arrival can be attacked by alternating categories", () => {
        const alternating = { ...first, positions: [0, 2, 4, 6] }
        const result = assign(checks[1].people, alternating, 0)
        if (result.kind !== "assigned") throw new Error("invalid")
        expect(result.treatment).toEqual(["E", "F", "G", "H"])
        expect(evaluate(result, checks[1].outcomes).estimate).toBe(6)
    })
    test("a fixed split cannot earn chance recognition on another category layout", () => {
        expect(recognize({ separate: false, order: "arrival", positions: [0, 1, 4, 5] })).toBe(
            "fixed-balanced"
        )
        expect(recognize({ ...balanced, positions: [1, 3] })).toBe("restricted-randomization")
    })
    test("all rule descriptions and check labels hide method names", () => {
        for (const separate of [true, false])
            for (const order of ["arrival", "reverse", "shuffle", "id", "category"] as const) {
                for (const positions of [
                    [0, 1],
                    [0, 2],
                    [0, 1, 2, 3]
                ]) {
                    expect(
                        methodNames.test(describeTreatmentRule({ separate, order, positions }))
                    ).toBe(false)
                }
            }
        for (const check of checks) {
            // Cover any future pre-reveal descriptions as well as today's labels.
            for (const value of Object.values(check)) {
                if (typeof value === "string") expect(methodNames.test(value)).toBe(false)
            }
        }
    })
    test("branches use the same rule", () => {
        expect(runBranch(balanced, "crops").result?.estimate).toBe(2)
        expect(runBranch(balanced, "pages").result?.estimate).toBe(1)
    })
    test("history gates checks and descriptions keep names hidden", () => {
        expect(arsenal.attack(first, 1752).kind).toBe("survived")
        expect(arsenal.attack(first, 1753).kind).toBe("broken")
        expect(methodNames.test(describeTreatmentRule(balanced))).toBe(false)
    })
})
