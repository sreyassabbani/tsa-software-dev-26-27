import { expect, test } from "bun:test"
import { recognize } from "../../engine/recognition"
import { alphabet } from "./cipher"
import { families, measure, telegram } from "./index"
import type { CipherStep } from "./legacy-steps"
import { inventFromSteps } from "./legacy-steps.fixtures"

function invention(...steps: CipherStep[]) {
    const result = inventFromSteps(telegram, steps)
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    return result.invention
}

test("recognizes a swap stacked on a shift by the resulting alphabet", () => {
    const combined = invention(
        { kind: "shift", by: 3 },
        { kind: "substitution", mapping: `BA${alphabet.slice(2)}` }
    )
    expect(combined.behavior).toMatchObject({ kind: "single-alphabet", shift: undefined })
    expect(recognize(combined, families)).toMatchObject({ family: { id: "substitution" } })
})

test("recognizes a substitution with a shifted alphabet as Caesar", () => {
    const caesar = invention({ kind: "substitution", mapping: `${alphabet.slice(4)}ABCD` })
    expect(caesar.behavior).toMatchObject({ kind: "single-alphabet", shift: 4 })
    expect(recognize(caesar, families)).toMatchObject({ family: { id: "caesar" } })
})

test("reports the shortest period and recognizes equivalent stacks", () => {
    const repeating = invention(
        { kind: "repeating-key", keyword: "ABCABC" },
        { kind: "shift", by: 3 }
    )
    expect(repeating.behavior).toEqual({ kind: "periodic", period: 3, shiftsOnly: true })
    expect(recognize(repeating, families)).toMatchObject({ family: { id: "bellaso" } })
    expect(measure(repeating)).toMatchObject([{ value: 355 }, { id: "period", value: 3 }])
})

test("measures a joint period beyond the selected message length", () => {
    const repeating = invention(
        { kind: "repeating-key", keyword: `B${"A".repeat(18)}` },
        { kind: "repeating-key", keyword: `C${"A".repeat(22)}` }
    )
    expect(repeating.behavior).toEqual({ kind: "periodic", period: 437, shiftsOnly: true })
})

test("reports an unmeasured period for a repeating stack beyond the probe budget", () => {
    // The keys are nonconstant with coprime lengths 127 and 131.
    const repeating = invention(
        { kind: "repeating-key", keyword: `B${"A".repeat(126)}` },
        { kind: "repeating-key", keyword: `C${"A".repeat(130)}` }
    )
    expect(repeating.behavior).toEqual({ kind: "period-unmeasured" })
    expect(recognize(repeating, families)).toEqual({ kind: "unknown" })
    expect(measure(repeating).map(({ id }) => id)).toEqual(["message-length"])
})

test("reduces repeating keys whose shifts cancel to one alphabet", () => {
    const cancelled = invention(
        { kind: "repeating-key", keyword: "ABC" },
        { kind: "repeating-key", keyword: "AZY" }
    )
    expect(cancelled.behavior).toMatchObject({ kind: "single-alphabet", shift: 0 })
})

test("distinguishes periodic non-rotations from Bellaso", () => {
    const combined = invention(
        { kind: "repeating-key", keyword: "ABC" },
        { kind: "substitution", mapping: `BA${alphabet.slice(2)}` }
    )
    expect(combined.behavior).toEqual({ kind: "periodic", period: 3, shiftsOnly: false })
    expect(recognize(combined, families)).toEqual({ kind: "unknown" })
})

test("autokey recognition requires plaintext feedback and the matching rule", () => {
    const autokey = invention({ kind: "autokey", keyword: "QUEENLY" })
    expect(autokey.behavior).toEqual({ kind: "aperiodic", primerLength: 7 })
    expect(recognize(autokey, families)).toMatchObject({ family: { id: "autokey" } })
    expect(measure(autokey)[1]).toMatchObject({ id: "key-length", value: 7 })

    const combined = invention({ kind: "autokey", keyword: "QUEENLY" }, { kind: "shift", by: 3 })
    expect(combined.behavior).toEqual({ kind: "aperiodic" })
    expect(recognize(combined, families)).toEqual({ kind: "unknown" })
})
