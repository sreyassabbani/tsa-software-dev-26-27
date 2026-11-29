import { expect, test } from "bun:test"
import { readRuleText, ruleTextLimit } from "./text"

test("normalizes ASCII letters and ignores common formatting", () => {
    expect(readRuleText("“a, B — c!”\n")).toEqual({ kind: "letters", letters: "ABC" })
    expect(readRuleText(" — ")).toEqual({ kind: "letters", letters: "" })
})

test.each([
    "A1B",
    "A*B",
    "A😄B",
    "АB",
    "Straße"
])("rejects unsupported letters and symbols %s", (input) => {
    expect(readRuleText(input).kind).toBe("unsupported")
})

test("bounds the letters and the input before normalization", () => {
    expect(readRuleText({}, 4).kind).toBe("invalid")
    expect(readRuleText("A".repeat(ruleTextLimit)).kind).toBe("letters")
    expect(readRuleText("AAAAA", 4).kind).toBe("invalid")
    expect(readRuleText(`AB${" ".repeat(16)}`, 4).kind).toBe("invalid")
})
