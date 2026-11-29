import { describe, expect, test } from "bun:test"
import { quoteProblems } from "../quote"
import { families } from "./index"
import { capturedInstructionsWords, theirWords, unquoted } from "./their-words"

describe("Secret Messages: their words", () => {
    test("every quote is complete, cited and short", () => {
        for (const quote of theirWords) {
            expect([quote.family, quoteProblems(quote)]).toEqual([quote.family, []])
        }
    })

    test("each family has exactly one quote or a stated reason, and no other key", () => {
        const quoted: string[] = theirWords.map((quote) => quote.family)
        const keys = [...quoted, ...Object.keys(unquoted)]
        expect(keys.sort()).toEqual(families.map((family): string => family.id).sort())
        expect(Object.values(unquoted).every((reason) => reason.trim() !== "")).toBe(true)
    })

    test("the list can't be changed at run time", () => {
        expect(Object.isFrozen(theirWords)).toBe(true)
        expect(theirWords.every((quote) => Object.isFrozen(quote))).toBe(true)
    })

    test("the captured-instructions quote is complete and from 1883", () => {
        expect(quoteProblems(capturedInstructionsWords)).toEqual([])
        expect(capturedInstructionsWords.date).toContain("1883")
    })
})
