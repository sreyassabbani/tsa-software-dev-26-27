import { describe, expect, it } from "bun:test"
import { knownRules } from "@/labs/fair-elections"
import { chosenRule, startInvent, withResult, withText } from "./invent"

const typed = withText(startInvent, "whoever is ranked last the least")

describe("invent screen state", () => {
    it("has nothing to send on a blank page", () => {
        expect(chosenRule(startInvent)).toBeUndefined()
    })

    it("sends a single reading as it is", () => {
        const read = withResult(typed, { kind: "readings", readings: [knownRules.irv] })
        expect(chosenRule(read)).toBe(knownRules.irv)
    })

    it("waits for a pick between two readings", () => {
        const read = withResult(typed, {
            kind: "readings",
            readings: [knownRules.irv, knownRules.coombs]
        })
        expect(chosenRule(read)).toBeUndefined()
        if (read.words.kind !== "readings") throw new Error("expected readings")
        const picked = { ...read, words: { ...read.words, picked: 1 } }
        expect(chosenRule(picked)).toBe(knownRules.coombs)
    })

    it("opens the step editor with the sentence kept when no model answers", () => {
        const off = withResult(typed, { kind: "unavailable", reason: "offline" })
        expect(off.way).toBe("steps")
        expect(off.text).toBe(typed.text)
        expect(chosenRule(off)).toBeUndefined()
    })

    it("drops a reading as soon as the sentence changes", () => {
        const read = withResult(typed, { kind: "readings", readings: [knownRules.irv] })
        expect(chosenRule(withText(read, "something else"))).toBeUndefined()
    })
})
