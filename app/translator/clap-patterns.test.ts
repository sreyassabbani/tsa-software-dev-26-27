import { expect, test } from "bun:test"
import { clapPatterns } from "./clap-patterns"

test("validates readings and rejects extra model text", () => {
    const rule = { kind: "rounded", rounding: "floor", offset: 0 }
    expect(clapPatterns.validate({ kind: "readings", readings: [rule] })).toMatchObject({
        kind: "readings",
        readings: [rule]
    })
    expect(
        clapPatterns.validate({ kind: "readings", readings: [{ ...rule, note: "answer" }] })
    ).toEqual({ kind: "unsupported" })
    expect(clapPatterns.validate({ kind: "needs-detail", detail: "gap-pattern" })).toEqual({
        kind: "needs-detail",
        detail: "gap-pattern"
    })
    expect(clapPatterns.validate({ kind: "named-method" })).toEqual({ kind: "named-method" })
})
