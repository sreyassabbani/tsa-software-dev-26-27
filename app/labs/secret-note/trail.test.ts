import { expect, test } from "bun:test"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { activeCard, appendCard, type NoteTrail, reviseCard, tries } from "./trail"
import { blankWriting, message } from "./writing"

const shift = (by: number): Rule => {
    const made = createRule(
        { steps: [{ kind: "move", amount: { kind: "fixed", by } }] },
        { letters: message.letters.length }
    )
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}
const writing = { ...blankWriting, sentence: "move every letter one forward" }
const start: NoteTrail = [{ kind: "note", writing }]

test("a card is added only where the one above leads to it", () => {
    const read = appendCard(start, { kind: "reading", writing })
    expect(activeCard(read).kind).toBe("reading")
    expect(appendCard(start, { kind: "attack", rule: shift(1), era: 1586 })).toBe(start)
})

test("a reading is replaced by what it found, not stacked", () => {
    const read = appendCard(start, { kind: "reading", writing })
    const found = reviseCard(read, { kind: "steps", writing, rule: shift(1) })
    expect(found.map(({ kind }) => kind)).toEqual(["note", "steps"])
})

test("only the newest card is edited in place, and only by its own kind", () => {
    const typed = reviseCard(start, { kind: "note", writing: { ...writing, sentence: "x" } })
    expect(typed[0].writing.sentence).toBe("x")
    expect(reviseCard(start, { kind: "change", writing })).toBe(start)
})

test("tries and the latest year come from Snag's cards in order", () => {
    let trail = appendCard(start, { kind: "reading", writing })
    trail = reviseCard(trail, { kind: "steps", writing, rule: shift(1) })
    trail = appendCard(trail, { kind: "maya", writing, rule: shift(1) })
    trail = appendCard(trail, { kind: "attack", rule: shift(1), era: 1586 })
    trail = appendCard(trail, { kind: "attack", rule: shift(1), era: 1863 })
    expect(tries(trail).map(({ at }) => at)).toEqual([3, 4])
    expect(tries(trail).map(({ card }) => card.era)).toEqual([1586, 1863])
})
