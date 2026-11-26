import { expect, test } from "bun:test"
import { createMessage, minimumLetters, telegram, telegramSource } from "./index"

test("rejects short messages based on ASCII letters instead of raw length", () => {
    const text = "a".repeat(minimumLetters - 1)
    expect(createMessage(`${text} ! ß 🙂 15`)).toEqual({
        kind: "too-short",
        count: minimumLetters - 1,
        minimum: minimumLetters
    })
})

test("accepts the exact minimum and preserves the display text", () => {
    const text = "a! ".repeat(minimumLetters)
    expect(createMessage(text)).toMatchObject({
        kind: "valid",
        message: { text, letters: "A".repeat(minimumLetters) }
    })
})

test("records the exact length of the archival excerpt", () => {
    expect(telegram.letters).toHaveLength(355)
    expect(telegram.letters).toHaveLength(telegramSource.letterCount)
})
