import { describe, expect, test } from "bun:test"
import { alphabet, telegram } from "@/labs/secret-messages"
import {
    backwards,
    climb,
    fixed,
    keyword,
    replace,
    rule
} from "@/labs/secret-messages/rule.fixtures"
import { blankDraft, type InventDraft } from "./invent-state"
import { judge } from "./judge"
import { readTelegramDraft, restoreInvent, restoreSent } from "./read-draft"
import { resume } from "./saved-draft"

const letters = telegram.letters.length
const stored = (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown
const restore = (value: unknown) => restoreInvent(stored(value), letters)

describe("saved drafts", () => {
    test("keeps the sentence, the chosen rule and the example", () => {
        const invent: InventDraft = {
            way: "words",
            sentence: "three along",
            answers: [{ detail: "shift-amount", text: "3" }],
            words: 4,
            example: "ZH",
            shown: {
                kind: "chosen",
                via: { kind: "words", said: "three along" },
                rule: rule(fixed(3)),
                unseen: ["Z"]
            }
        }
        expect(restore({ invent })).toEqual(invent)
    })

    test("keeps readings that are still waiting to be picked", () => {
        const invent: InventDraft = {
            ...blankDraft,
            shown: {
                kind: "choosing",
                via: { kind: "hand" },
                rules: [rule(climb("message")), rule(climb("word"))]
            }
        }
        expect(restore({ invent })).toEqual(invent)
    })

    test("drops a stored rule the engine no longer accepts", () => {
        const shown = { kind: "chosen", via: { kind: "hand" }, rule: { steps: [{ kind: "x" }] } }
        const draft = restore({ invent: { ...blankDraft, sentence: "kept", shown } })
        expect(draft.sentence).toBe("kept")
        expect(draft.shown).toEqual({ kind: "asking" })
    })

    test("turns steps from the old workbench into a rule", () => {
        const steps = [
            { kind: "substitution", pairs: [["A", "E"]] },
            { kind: "repeating-key", keyword: "KEY" },
            { kind: "decoys", every: 3, letters: "X" }
        ]
        expect(restore({ steps }).shown).toMatchObject({
            kind: "chosen",
            via: { kind: "edited" },
            rule: rule(replace({ A: "E", E: "A" }), keyword("KEY"), {
                kind: "decoys",
                every: 3,
                letters: "X"
            })
        })
    })

    test("turns an old random key into the same rule", () => {
        const key = alphabet.repeat(20)
        expect(restore({ steps: [{ kind: "one-time-pad", key }] }).shown).toMatchObject({
            rule: { steps: [{ kind: "move", amount: { kind: "pad", key } }] }
        })
    })

    test.each([
        [[]],
        [[{ kind: "repeating-key", keyword: "" }]],
        [[{ kind: "substitution", pairs: [] }]],
        [[{ kind: "substitution" }]],
        [[{ kind: "unheard-of" }]],
        [undefined]
    ])("starts blank when old steps %j make no rule", (steps) => {
        expect(restore({ steps })).toEqual(blankDraft)
    })

    test("restores the last broken rule only if it is still a rule", () => {
        const sent = { rule: rule(backwards), messageText: "m", attack: "Counting letters" }
        expect(restoreSent(stored(sent), letters)).toEqual(sent)
        expect(restoreSent({ messageText: "m" }, letters)).toBeUndefined()
    })
})

describe("resuming a visit", () => {
    const made = rule(fixed(3))
    const invent: InventDraft = {
        ...blankDraft,
        shown: { kind: "chosen", via: { kind: "hand" }, rule: made, unseen: [] }
    }
    const verdict = judge({ text: telegram.text, rule: made, era: 1586, seed: 0 })
    const saved = { stage: "judged", era: 1586, attempts: 1, invent, judged: verdict }
    const read = (change: object = {}) => {
        const draft = readTelegramDraft(stored({ ...saved, ...change }))
        if (!draft) throw new Error("The draft should be readable.")
        return resume(draft)
    }

    test("a result comes back beside the verdict stored for it", () => {
        expect(read()).toMatchObject({ stage: "judged", era: 1586 })
        expect(read({ stage: "revealing" }).stage).toBe("revealing")
    })

    test("a verdict reached on another rule or message is not shown", () => {
        const other = { ...invent, shown: { ...invent.shown, rule: rule(fixed(4)) } }
        expect(read({ invent: other }).stage).toBe("inventing")
        expect(read({ messageText: "e".repeat(400) }).stage).toBe("inventing")
    })

    test("an interrupted attack resumes before it", () => {
        expect(read({ stage: "attacking", judged: undefined }).stage).toBe("inventing")
    })

    test("a year the adversary was never in drops the draft", () => {
        expect(readTelegramDraft(stored({ ...saved, era: 3000 }))).toBeUndefined()
    })
})
