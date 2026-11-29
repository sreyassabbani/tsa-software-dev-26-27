import { expect, test } from "bun:test"
import { repeat, resend } from "../../labs/torn-qr/rule.fixtures"
import { tornQr } from "./torn-qr"

const reply = (...readings: unknown[]) => ({
    kind: "readings",
    readings,
    detail: null,
    what: null
})
const extend = (...steps: unknown[]) => ({ starts: "message", steps })

test("keeps only what the constructor accepts and merges readings that behave the same", () => {
    const result = tornQr.validate(
        reply(extend(repeat(3)), extend(resend(2)), extend(resend(2)), extend(repeat(9)))
    )
    expect(result?.kind === "readings" && result.readings).toHaveLength(2)
})

test("accepts its own readings again", () => {
    const result = tornQr.validate(reply(extend(repeat(3)), extend(resend(3))))
    if (result?.kind !== "readings") throw new Error("expected readings")
    expect(tornQr.validate(reply(...JSON.parse(JSON.stringify(result.readings))))).toEqual(result)
})

test("turns a reading with a gap into the engine's question", () => {
    expect(tornQr.validate(reply(extend(repeat(1))))).toEqual({
        kind: "needs-detail",
        detail: "repeat-count"
    })
})

test("lets no text from the model through", () => {
    const sneaky = { ...extend(repeat(3)), note: "This is unbreakable." }
    expect(tornQr.validate(reply(sneaky))).toEqual({ kind: "unsupported" })
    expect(tornQr.validate({ kind: "named-method", message: "Try Hamming" })).toEqual({
        kind: "named-method"
    })
    expect(tornQr.validate("unbreakable")).toBeUndefined()
})
