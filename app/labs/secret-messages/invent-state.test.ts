import { describe, expect, test } from "bun:test"
import {
    createMessage,
    describeRule,
    detailQuestions,
    inferFromExample,
    telegram
} from "@/labs/secret-messages"
import {
    backwards,
    climb,
    fixed,
    replace,
    rule,
    wordsBackwards
} from "@/labs/secret-messages/rule.fixtures"
import {
    addWord,
    afterExample,
    afterTranslation,
    answerDetail,
    blankDraft,
    choose,
    edited,
    type InventDraft,
    openingWords,
    sendBlocker,
    spokenRule,
    writeSentence,
    yourRows
} from "./invent-state"

const parsed = createMessage(telegram.text)
const typed = writeSentence(blankDraft, "move every letter along")
const translated = (...rules: ReturnType<typeof rule>[]) =>
    afterTranslation(typed, { kind: "readings", readings: rules }, telegram)
const byHand = (given: string, becomes: string, from: InventDraft = blankDraft) =>
    afterExample(
        { ...from, way: "hand", example: becomes },
        inferFromExample(telegram, given, becomes),
        telegram
    )

describe("what a translator's answer shows", () => {
    test("one reading is shown to be confirmed", () => {
        expect(translated(rule(fixed(3))).shown).toMatchObject({
            kind: "chosen",
            via: { kind: "words", said: typed.sentence }
        })
    })

    test("readings that behave the same are one reading", () => {
        expect(translated(rule(fixed(3)), rule(fixed(3))).shown.kind).toBe("chosen")
    })

    test("readings that differ wait for the learner to pick", () => {
        const draft = translated(rule(climb("message")), rule(climb("word")))
        expect(draft.shown.kind).toBe("choosing")
        expect(sendBlocker(draft, parsed)).toBe("Pick the one you meant first.")
        const picked = choose(draft, rule(climb("word")))
        expect(picked.shown).toMatchObject({ kind: "chosen", rule: rule(climb("word")) })
        expect(sendBlocker(picked, parsed)).toBeUndefined()
    })

    test.each([
        { kind: "named-method" },
        { kind: "unsupported" },
        { kind: "not-a-cipher", what: "hiding" },
        { kind: "needs-detail", detail: "shift-amount" }
    ] as const)("$kind keeps the sentence and asks again", (result) => {
        const draft = afterTranslation(typed, result, telegram)
        expect(draft.shown).toEqual({ kind: "asking", notice: result })
        expect(draft.sentence).toBe(typed.sentence)
        expect(draft.way).toBe("words")
    })

    test("with no translator, the by-hand way opens and the sentence is kept", () => {
        const draft = afterTranslation(typed, { kind: "unavailable", reason: "offline" }, telegram)
        expect(draft).toMatchObject({ way: "hand", sentence: typed.sentence })
        expect(draft.shown).toEqual({ kind: "asking", notice: { kind: "unavailable" } })
    })

    test("an answer to the engine's question is read with the sentence", () => {
        const asked = answerDetail(typed, "shift-amount", " 3 ")
        expect(spokenRule(asked)).toBe(`${typed.sentence} ${detailQuestions["shift-amount"]} 3`)
        expect(spokenRule(answerDetail(asked, "shift-amount", "4"))).toEndWith("? 4")
        expect(writeSentence(asked, "something else").answers).toEqual([])
    })
})

describe("working an example by hand", () => {
    test("one pattern is shown to be confirmed", () => {
        const draft = byHand(openingWords(telegram, 3), "ZH LQWHQG WR")
        expect(draft.shown).toMatchObject({
            kind: "chosen",
            via: { kind: "hand" },
            rule: rule(fixed(3))
        })
        expect(sendBlocker(draft, parsed)).toBeUndefined()
    })

    test("an example that settles nothing asks for one more word", () => {
        const draft = byHand("We", "ZH")
        expect(draft.words).toBe(blankDraft.words + 1)
        expect(draft.shown).toMatchObject({ kind: "asking", notice: { kind: "example" } })
        expect(draft.example).toBe("ZH")
    })

    test("a mistake keeps the same words", () => {
        const draft = byHand(openingWords(telegram, 3), "ZH")
        expect(draft.words).toBe(blankDraft.words)
        expect(draft.shown.kind).toBe("asking")
    })

    test("two patterns can be settled by one more word", () => {
        const draft = byHand("intend", "dnetni")
        expect(draft.shown).toMatchObject({
            kind: "choosing",
            rules: [rule(backwards), rule(wordsBackwards)]
        })
        expect(addWord(draft)).toMatchObject({ words: 4, shown: { kind: "asking" } })
    })
})

describe("what can be sent", () => {
    test("a blank page and a short message can't", () => {
        expect(sendBlocker(blankDraft, parsed)).toBeDefined()
        expect(sendBlocker(translated(rule(fixed(3))), createMessage("short"))).toStartWith(
            "Write at least"
        )
    })

    test("a rule the friend can't undo can't", () => {
        const draft = edited(blankDraft, rule(replace({ A: "*", E: "*" })))
        expect(sendBlocker(draft, parsed)).toStartWith("Your friend can’t undo this.")
    })

    test("words changed after they were read can't", () => {
        const draft = writeSentence(translated(rule(fixed(3))), "move them further")
        expect(sendBlocker(draft, parsed)).toContain("Read it back")
    })

    test("a repair that behaves like the broken rule is noticed", () => {
        const last = { rule: rule(fixed(3)), messageText: telegram.text, attack: "Counting" }
        expect(sendBlocker(edited(blankDraft, rule(fixed(1), fixed(2))), parsed, { last })).toBe(
            "That works the same way as before."
        )
        expect(sendBlocker(edited(blankDraft, rule(fixed(4))), parsed, { last })).toBeUndefined()
        const elsewhere = { ...last, messageText: "another message" }
        expect(
            sendBlocker(edited(blankDraft, rule(fixed(3))), parsed, { last: elsewhere })
        ).toBeUndefined()
    })
})

describe("the learner's side of the comparison", () => {
    test("is their own sentence when they typed it", () => {
        expect(yourRows(translated(rule(fixed(3))))).toEqual([`“${typed.sentence}”`])
    })

    test("is their described steps after working by hand or editing", () => {
        const made = rule(fixed(3))
        expect(yourRows(edited(translated(made), made))).toEqual([...describeRule(made)])
        expect(yourRows(byHand(openingWords(telegram, 3), "ZH LQWHQG WR"))).toEqual([
            ...describeRule(made)
        ])
    })
})
