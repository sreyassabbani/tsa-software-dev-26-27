import { expect, test } from "bun:test"
import { readTrail } from "./saved"
import { blankWriting } from "./writing"

const writing = { ...blankWriting, sentence: "move every letter one forward" }
const shift = { steps: [{ kind: "move", amount: { kind: "fixed", by: 1 } }] }

test("a saved trail comes back card for card", () => {
    const trail = [
        { kind: "note", writing },
        { kind: "steps", writing, rule: shift },
        { kind: "maya", writing, rule: shift },
        { kind: "attack", rule: shift, era: 1586 }
    ]
    const read = readTrail(JSON.parse(JSON.stringify({ trail })))
    expect(read?.map(({ kind }) => kind)).toEqual(["note", "steps", "maya", "attack"])
})

test("a damaged rule, an unknown card or a card out of order drops the trail", () => {
    const bad = { steps: [{ kind: "move", amount: { kind: "fixed", by: "far" } }] }
    expect(
        readTrail({
            trail: [
                { kind: "note", writing },
                { kind: "steps", writing, rule: bad }
            ]
        })
    ).toBeUndefined()
    expect(readTrail({ trail: [{ kind: "note", writing }, { kind: "verdict" }] })).toBeUndefined()
    expect(
        readTrail({
            trail: [
                { kind: "note", writing },
                { kind: "attack", rule: shift, era: 1586 }
            ]
        })
    ).toBeUndefined()
    expect(readTrail({ trail: [{ kind: "steps", writing, rule: shift }] })).toBeUndefined()
})

test("no verdict is stored, so none can be made up", () => {
    const read = readTrail({
        trail: [
            { kind: "note", writing },
            { kind: "steps", writing, rule: shift },
            { kind: "maya", writing, rule: shift },
            { kind: "attack", rule: shift, era: 1586, outcome: { kind: "survived" } }
        ]
    })
    expect(read?.at(-1)).toEqual({ kind: "attack", rule: expect.anything(), era: 1586 })
})

test("an unsupported year cannot crash a resumed attack card", () => {
    const trail = [
        { kind: "note", writing },
        { kind: "steps", writing, rule: shift },
        { kind: "maya", writing, rule: shift },
        { kind: "attack", rule: shift, era: 2000 }
    ]
    expect(readTrail({ trail })).toBeUndefined()
})

test("a previously read hint opens on the finished card", () => {
    const trail = [
        { kind: "note", writing },
        { kind: "steps", writing, rule: shift },
        { kind: "maya", writing, rule: shift },
        { kind: "attack", rule: shift, era: 1586 },
        { kind: "history", writing, rule: shift },
        { kind: "elsewhere", rule: shift, read: true }
    ]
    const restored = readTrail({ trail })
    expect(restored?.slice(-2).map(({ kind }) => kind)).toEqual(["elsewhere", "finished"])
    expect(readTrail({ trail: restored })).toEqual(restored)
})
