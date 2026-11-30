import { expect, test } from "bun:test"
import { createRule } from "@/labs/secret-messages/rule-create"
import { familyOf } from "./found"
import { fromExamples, fromWords } from "./settle"
import type { NoteTrail } from "./trail"
import { blankWriting, message, openingWords } from "./writing"

const rule = (steps: unknown[]) => {
    const made = createRule({ steps }, { letters: message.letters.length })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}
const shift = rule([{ kind: "move", amount: { kind: "fixed", by: 3 } }])
const handWriting = { ...blankWriting, way: "hand" as const, example: "WKH ELUWKGDB FDUG" }
const start: NoteTrail = [{ kind: "note", writing: handWriting }]

test("the opening words are the note's own", () => {
    expect(openingWords(3)).toBe("The birthday card")
})

test("a hand-worked shift settles on one set of steps", () => {
    const card = fromExamples(start, handWriting)
    expect(card.kind).toBe("steps")
    expect(card.kind === "steps" && familyOf(card.rule)).toBe("caesar")
})

test("steps that work the same as Snag's last try come back as the same", () => {
    const tried: NoteTrail = [
        { kind: "note", writing: handWriting },
        { kind: "steps", writing: handWriting, rule: shift },
        { kind: "maya", writing: handWriting, rule: shift },
        { kind: "attack", rule: shift, era: 1586 }
    ]
    expect(fromExamples(tried, handWriting).kind).toBe("same")
})

test("an example that doesn't settle asks for one more word", () => {
    const card = fromExamples(start, { ...handWriting, example: "QKH" })
    expect(["hand", "steps", "compare", "unseen"]).toContain(card.kind)
    if (card.kind === "hand") expect(["more", "mismatch"]).toContain(card.opening)
})

test("no answer from the translator keeps the sentence and says why", () => {
    const writing = { ...blankWriting, sentence: "hide it" }
    const offline = fromWords(start, writing, { kind: "unavailable", reason: "offline" })
    expect(offline).toEqual({ kind: "unreadable", writing, reason: { kind: "offline" } })
    const other = fromWords(start, writing, { kind: "not-a-cipher", what: "other" })
    expect(other.kind === "unreadable" && other.reason.kind).toBe("unsupported")
})
