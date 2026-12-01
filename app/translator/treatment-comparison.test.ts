import { expect, test } from "bun:test"
import { treatmentComparison } from "./treatment-comparison"

test("treatment readings are constructed and invalid decisions rejected", () => {
    const rule = { separate: true, order: "shuffle", positions: [0, 1] } as const
    expect(treatmentComparison.validate({ kind: "readings", readings: [rule] })).toEqual({
        kind: "readings",
        readings: [rule]
    })
    expect(
        treatmentComparison.validate({
            kind: "readings",
            readings: [{ ...rule, positions: [0, 0] }]
        })
    ).toEqual({ kind: "needs-detail", detail: "positions" })
    for (const kind of ["named-method", "unsupported"] as const)
        expect(treatmentComparison.validate({ kind })).toEqual({ kind })
})

test("off topic is preserved", () => {
    expect(treatmentComparison.validate({ kind: "not-a-cipher", what: "other" })).toEqual({
        kind: "not-a-cipher",
        what: "other"
    })
})
