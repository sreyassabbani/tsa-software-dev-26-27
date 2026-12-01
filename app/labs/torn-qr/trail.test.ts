import { expect, test } from "bun:test"
import { createQrRule } from "@/labs/torn-qr"
import { sampleMessage, smudgeKey } from "@/labs/torn-qr/smudge"
import { type Authored, earlierCases } from "./trail"
import { readQrSession } from "./trail-storage"

const made = createQrRule({ starts: "message", steps: [] })
if (made.kind !== "valid") throw new Error(made.reason)
const author: Authored = { rule: made.rule, sentence: "", via: "hand" }

test("reruns the clean strip, saved scratches, final scratches and every Snag discovery", () => {
    const saved = { message: sampleMessage, spots: [0, 2] }
    const first = { message: [0, 0, 0, 0], spots: [0] } as const
    const second = { message: [0, 0, 0, 1], spots: [5, 2] } as const
    expect(
        earlierCases([
            { kind: "run", author, saved: [saved], spots: [1] },
            {
                kind: "snag",
                author,
                result: { kind: "broken", example: first, scope: "one-square-broke" }
            },
            { kind: "run", author, saved: [{ ...saved, spots: [2, 0] }], spots: [] },
            {
                kind: "snag",
                author,
                result: { kind: "broken", example: second, scope: "one-square-broke" }
            }
        ]).map(({ kind, example }) => [kind, smudgeKey(example)])
    ).toEqual([
        ["original", "1011:"],
        ["own", "1011:0,2"],
        ["own", "1011:1"],
        ["snag", "0000:0"],
        ["snag", "0001:2,5"]
    ])
})

test("a hand repair can resume while a square still has no value", () => {
    const pending = {
        id: "test",
        cards: [
            { kind: "opening", sentence: "my words" },
            {
                kind: "hand",
                sentence: "my words",
                draft: { starts: "message", steps: [{ kind: "new-square", covers: [1], when: "" }] }
            }
        ]
    } as const
    expect(readQrSession(pending)).toEqual(pending)
    expect(
        readQrSession({
            ...pending,
            cards: [...pending.cards, { kind: "run", author, spots: [-1], saved: [] }]
        })
    ).toBeUndefined()
})
