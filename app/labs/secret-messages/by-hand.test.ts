/** The way in with no network, from the learner's example to the adversary's verdict. */
import { describe, expect, test } from "bun:test"
import { createMessage, inferFromExample, telegram } from "@/labs/secret-messages"
import {
    backwards,
    climb,
    columns,
    fixed,
    keyword,
    replace,
    rule,
    wordsBackwards
} from "@/labs/secret-messages/rule.fixtures"
import { encryptRule, runRule, writeScrambled } from "@/labs/secret-messages/rule-run"
import { shapeOf } from "@/labs/secret-messages/shape"
import {
    afterExample,
    blankDraft,
    chosenRule,
    type InventDraft,
    openingWords,
    sendBlocker
} from "./invent-state"
import { judge } from "./judge"
import { restoreInvent } from "./saved-draft"

/** A learner who scrambles each set of words shown, saving and reloading in between. */
function work(secret: ReturnType<typeof rule>): InventDraft {
    let draft: InventDraft = { ...blankDraft, way: "hand" }
    while (draft.shown.kind === "asking" && draft.words <= 12) {
        const given = openingWords(telegram, draft.words)
        const letters = given.replace(/[^a-zA-Z]/g, "").toUpperCase()
        const example = writeScrambled(secret, runRule(secret, letters, shapeOf(given)))
        const checked = afterExample(
            { ...draft, example },
            inferFromExample(telegram, given, example),
            telegram
        )
        const stored = JSON.parse(JSON.stringify({ invent: checked }))
        draft = restoreInvent(stored, telegram.letters.length)
        expect(draft.example).toBe(example)
    }
    return draft
}

describe("working a rule by hand", () => {
    test.each([
        ["one amount", rule(fixed(3))],
        ["a climb", rule(climb("message"))],
        ["a long repeating word", rule(keyword("QUARTZBLIMP"))],
        ["backwards", rule(backwards)],
        ["each word backwards", rule(wordsBackwards)],
        ["rows read downwards", rule(columns(4))],
        ["a pair of swapped letters", rule(replace({ E: "T", T: "E" }))]
    ])("takes %s all the way to a verdict", (_, secret) => {
        const draft = work(secret)
        const made = chosenRule(draft)
        if (!made) throw new Error(`No rule after ${draft.words} words.`)
        expect(encryptRule(made, telegram)).toBe(encryptRule(secret, telegram))
        expect(sendBlocker(draft, createMessage(telegram.text))).toBeUndefined()
        const verdict = judge({ text: telegram.text, rule: made, era: 1586, seed: 0 })
        expect(verdict.kind).toBe("judged")
    })

    test("says so, and sends nothing, when no rule it knows fits", () => {
        const given = openingWords(telegram, 12)
        const noise = [...given.replace(/[^a-zA-Z]/g, "")]
            .map((_, i) => "QJXZKVBWPYGF"[(i * i + 3 * i) % 12])
            .join("")
        const draft = afterExample(
            { ...blankDraft, way: "hand", example: noise },
            inferFromExample(telegram, given, noise),
            telegram
        )
        expect(draft.shown).toMatchObject({ kind: "asking", notice: { kind: "example" } })
        expect(sendBlocker(draft, createMessage(telegram.text))).toBeDefined()
    })
})
