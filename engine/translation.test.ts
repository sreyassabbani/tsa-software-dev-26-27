import { expect, test } from "bun:test"
import {
    checkReadings,
    maxReadings,
    readTranslatorReply,
    translatorReplySchema
} from "./translation"

const details = ["amount", "word"] as const
const read = (input: unknown) => readTranslatorReply(input, details)

test("accepts each kind of reply, with unrelated fields set to null", () => {
    const empty = { readings: null, detail: null, what: null }
    expect(read({ ...empty, kind: "readings", readings: [1] })).toEqual({
        kind: "readings",
        readings: [1]
    })
    expect(read({ ...empty, kind: "needs-detail", detail: "word" })).toEqual({
        kind: "needs-detail",
        detail: "word"
    })
    expect(read({ ...empty, kind: "not-a-cipher", what: "hiding" })).toEqual({
        kind: "not-a-cipher",
        what: "hiding"
    })
    expect(read({ ...empty, kind: "named-method" })).toEqual({ kind: "named-method" })
    expect(read({ kind: "unsupported" })).toEqual({ kind: "unsupported" })
})

test("never passes a model's own text through", () => {
    expect(read({ kind: "named-method", note: "That is Vigenère" })).toEqual({
        kind: "named-method"
    })
    for (const input of [
        null,
        "unsupported",
        { kind: "answer", text: "hello" },
        { kind: "readings", readings: [] },
        { kind: "needs-detail", detail: "Tell me more" },
        { kind: "not-a-cipher", what: "a poem" }
    ]) {
        expect(read(input)).toBeUndefined()
    }
})

test("limits how many readings are checked", () => {
    const reply = read({ kind: "readings", readings: Array(50).fill(1) })
    expect(reply?.kind === "readings" && reply.readings.length).toBe(maxReadings)
})

const evenOnly = (reading: unknown) =>
    typeof reading === "number" && reading % 2 === 0
        ? { kind: "valid" as const, reading }
        : { kind: "invalid" as const, detail: reading === 1 ? ("amount" as const) : undefined }

test("keeps only readings the lab accepts, else asks or declines", () => {
    const check = (readings: unknown[]) => checkReadings({ kind: "readings", readings }, evenOnly)
    expect(check([1, 2, 3, 4])).toEqual({ kind: "readings", readings: [2, 4] })
    expect(check([3, 1])).toEqual({ kind: "needs-detail", detail: "amount" })
    expect(check([3])).toEqual({ kind: "unsupported" })
    expect(checkReadings({ kind: "named-method" }, evenOnly)).toEqual({ kind: "named-method" })
})

test("the reply schema is a strict object built around the lab's grammar", () => {
    const grammar = { type: "integer" }
    const schema = translatorReplySchema(grammar, details)
    expect<string[]>([...schema.required]).toEqual(Object.keys(schema.properties))
    expect(schema.additionalProperties).toBe(false)
    expect(schema.properties.readings.anyOf[0]).toEqual({ type: "array", items: grammar })
    expect(schema.properties.detail.anyOf[0]).toEqual({ type: "string", enum: ["amount", "word"] })
})
