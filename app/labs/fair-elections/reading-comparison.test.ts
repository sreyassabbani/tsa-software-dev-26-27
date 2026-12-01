import { expect, test } from "bun:test"
import { dinner } from "@/labs/fair-elections/dinner"
import { knownRule, knownRules } from "@/labs/fair-elections/known-rules"
import { comparesLastChoices, comparisonCards, readingNames } from "./reading-comparison"

test("names the two last-choice readings by their different actions", () => {
    const rules = [knownRule({ kind: "fewest-last" }), knownRules.coombs] as const
    expect(readingNames(rules)).toEqual([
        "Count last places once",
        expect.stringContaining("Cross off the most last choices")
    ])
    expect(comparesLastChoices(rules)).toBe(true)
    expect(comparesLastChoices([rules[1], rules[0]])).toBe(true)
    expect(comparesLastChoices([knownRules.borda, rules[1]])).toBe(false)
})

test("shows each friend’s ranking separately", () => {
    expect(comparisonCards(dinner).map(({ label }) => label)).toEqual([
        "Ana",
        "Ben",
        "Cal",
        "Dee",
        "Eli",
        "Fay",
        "Gus"
    ])
})
