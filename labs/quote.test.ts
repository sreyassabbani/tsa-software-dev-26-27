import { describe, expect, test } from "bun:test"
import { type Quote, quoteProblems, quoteWordLimit, wordCount } from "./quote"

// Sample data, not a historical quote.
const sample: Quote = {
    author: "Sample",
    title: "Sample",
    date: "sample",
    locator: "p. 1",
    url: "https://example.org/",
    checked: "sample",
    language: "en",
    text: "one two three",
    translation: { kind: "original-english" },
    voice: { kind: "inventor" }
}

describe("quote checks", () => {
    test("symbols and omission marks aren't words", () => {
        expect(wordCount("a + b, […] & so")).toBe(3)
    })

    test("a sound quote has no problems", () => {
        expect(quoteProblems(sample)).toEqual([])
    })

    test("rejects a long quote, a bare locator, plain http and a missing translation", () => {
        const bad: Quote = {
            ...sample,
            language: "fr",
            locator: "somewhere",
            url: "http://example.org/",
            text: "mot ".repeat(quoteWordLimit + 1)
        }
        expect(quoteProblems(bad).length).toBeGreaterThanOrEqual(4)
    })
})
