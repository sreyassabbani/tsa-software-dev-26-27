import { expect, test } from "bun:test"
import { check, count, extend, repeat, resend, rule } from "@/labs/torn-qr/rule.fixtures"
import {
    afterTranslation,
    answerDetail,
    askedMessage,
    blankDraft,
    choose,
    edited,
    type InventDraft,
    removeExample,
    sendBlocker,
    spokenRule,
    tellingWord,
    writeExample,
    writeSentence,
    yourRows
} from "./invent-state"

const typed = (draft: InventDraft, entry: string) => writeExample({ ...draft, entry })
const said = writeSentence(blankDraft, "send it three times")

test("one reading is shown; two wait for a choice", () => {
    const one = afterTranslation(said, { kind: "readings", readings: [extend(repeat(3))] })
    expect(one.shown.kind).toBe("chosen")
    const readings = [extend(repeat(3)), extend(resend(3))]
    const two = afterTranslation(said, { kind: "readings", readings })
    expect(two.shown.kind).toBe("choosing")
    expect(sendBlocker(two)).toBe("Pick the one you meant first.")
    const picked = choose(two, readings[1] as (typeof readings)[number])
    expect(sendBlocker(picked)).toBeUndefined()
    expect(yourRows(picked)).toEqual(["“send it three times”"])
})

test("no model keeps the sentence and offers the by-hand way", () => {
    const next = afterTranslation(said, { kind: "unavailable", reason: "no-model" })
    expect(next).toMatchObject({ way: "hand", sentence: "send it three times" })
    expect(next.shown).toEqual({ kind: "asking", notice: { kind: "unavailable" } })
})

test("answers travel with the sentence and are dropped when it changes", () => {
    const answered = answerDetail(said, "repeat-count", " 3 ")
    expect(spokenRule(answered)).toBe("send it three times How many times do you send it? 3")
    expect(writeSentence(answered, "other").answers).toEqual([])
})

test("asks for messages in turn until the by-hand examples settle", () => {
    expect(askedMessage(blankDraft)).toBe("1011")
    const first = typed(blankDraft, "111 000 111 111")
    expect(first.shown.kind).toBe("asking")
    expect(askedMessage(first)).toBe("0110")
    const second = typed(first, "000111111000")
    expect(second.shown.kind).toBe("chosen")
    expect(yourRows(second)[1]).toContain("3 times in a row")
    expect(sendBlocker(second)).toBeUndefined()
})

test("a version that can't fit stays in the box, and a written one can be removed", () => {
    const first = typed(blankDraft, "10111")
    const wrong = typed(first, "011")
    expect(wrong.entry).toBe("011")
    expect(wrong.examples).toHaveLength(1)
    expect(askedMessage(removeExample(wrong, "1011"))).toBe("1011")
})

test("blocks a rule the friend can't read, with the evidence", () => {
    const draft = edited(blankDraft, rule("empty", count()))
    expect(sendBlocker(draft)).toContain("can’t tell some of your messages apart")
})

test("notices a repair that changes nothing, and words changed after reading", () => {
    const draft = edited(blankDraft, extend(check([0])))
    expect(sendBlocker(draft, extend(check([0])))).toBe("That works the same way as before.")
    expect(sendBlocker(draft, extend(check([1])))).toBeUndefined()
    const read = afterTranslation(said, { kind: "readings", readings: [extend(repeat(3))] })
    expect(sendBlocker(writeSentence(read, "twice"))).toContain("Read it back")
})

test("compares readings on a message where they differ", () => {
    const rules = [extend(check([0])), extend(check([0, 1, 2, 3]))]
    expect(tellingWord(rules, [1, 0, 1, 1])).not.toEqual([1, 0, 1, 1])
    expect(tellingWord(rules, [0, 1, 0, 0])).toEqual([0, 1, 0, 0])
})
