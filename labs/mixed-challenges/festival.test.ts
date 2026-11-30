import { expect, test } from "bun:test"
import { type FestivalDecision, festivalResult, readFestivalDecision } from "./festival"

const decision = (first: string, second: string, sendFirstPrivately = false): FestivalDecision => ({
    entries: [
        { code: first, sendPrivately: sendFirstPrivately },
        { code: second, sendPrivately: false }
    ],
    reason: "I compared both public records."
})

test("keeps public identifiability and private delivery separate", () => {
    const unchanged = festivalResult(decision("P17", "P42"))
    expect(unchanged.exposed).toBe(true)
    expect(unchanged.deliveries.map((entry) => entry.outcome)).toEqual(["found", "found"])

    const changed = festivalResult(decision("P63", "P42"))
    expect(changed.exposed).toBe(false)
    expect(changed.deliveries.map((entry) => entry.outcome)).toEqual(["missing", "found"])

    const delivered = festivalResult(decision("P63", "P42", true))
    expect(delivered.exposed).toBe(false)
    expect(delivered.deliveries.map((entry) => entry.outcome)).toEqual(["found", "found"])
})

test("also accounts for missing, reused and swapped codes", () => {
    for (const [draft, expected] of [
        [decision("", ""), ["missing", "missing"]],
        [decision("P42", "P42", true), ["ambiguous", "ambiguous"]],
        [decision("P42", "P17"), ["misleading", "misleading"]]
    ] as const) {
        expect(festivalResult(draft).deliveries.map((entry) => entry.outcome)).toEqual([
            ...expected
        ])
    }
})

test("validates saved rules without filling in a blank reason or a missing slip", () => {
    const saved = decision("P63", "P42", true)
    expect(readFestivalDecision(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
    expect(readFestivalDecision({ ...saved, reason: " " })).toBeUndefined()
    expect(readFestivalDecision(decision("?", "P42"))).toBeUndefined()
    expect(readFestivalDecision(decision("", "P42", true))).toBeUndefined()
    expect(readFestivalDecision({ ...saved, entries: [saved.entries[0]] })).toBeUndefined()
})

test("the same unchanged shortlist has different consequences for the two programs", () => {
    const unchanged = decision("P17", "P42")
    expect(festivalResult(unchanged).exposed).toBe(true)
    const contrast = festivalResult(unchanged, "P70")
    expect(contrast.exposed).toBe(false)
    expect(contrast.deliveries.map((entry) => entry.outcome)).toEqual(["found", "found"])
})
