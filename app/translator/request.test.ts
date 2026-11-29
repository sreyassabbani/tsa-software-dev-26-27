import { expect, test } from "bun:test"
import { maxSentence, normalizeSentence, readRequest } from "./request"

test("normalizes case and spacing only", () => {
    expect(normalizeSentence("  Move\n each\tLETTER  ")).toBe("move each letter")
    expect(normalizeSentence("move 1")).not.toBe(normalizeSentence("move 2"))
})

test("caps a sentence at 400 characters after trimming", () => {
    const ask = (text: string) => readRequest({ lab: "secret-messages", text }).kind
    expect(maxSentence).toBe(400)
    expect(ask(` ${"a".repeat(400)} `)).toBe("valid")
    expect(ask("a".repeat(401))).toBe("too-long")
})

test("refuses anything that isn't a lab and some words", () => {
    for (const body of [
        null,
        "text",
        {},
        { lab: "secret-messages" },
        { lab: "secret-messages", text: "  " },
        { lab: "secret-messages", text: 4 },
        { lab: "__proto__", text: "hi" }
    ]) {
        expect(readRequest(body).kind).toBe("malformed")
    }
})
