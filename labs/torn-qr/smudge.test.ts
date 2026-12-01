import { describe, expect, test } from "bun:test"
import { ALL_WORDS } from "./code"
import { createInvention } from "./invention"
import { createQrRule } from "./rule-create"
import { runSmudge, sampleMessage, smudgeKey } from "./smudge"

function invention(groups: readonly (readonly number[])[]) {
    const rule = createQrRule({
        starts: "message",
        steps: groups.map((covers) => ({ kind: "check-bit", when: "odd", covers }))
    })
    if (rule.kind !== "valid") throw new Error(rule.reason)
    const made = createInvention(rule.rule)
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.invention
}

describe("the same physical scratch on successive strips", () => {
    test("one added mark can notice a damaged mark without locating it", () => {
        const result = runSmudge(invention([[0, 1, 2, 3]]), {
            message: sampleMessage,
            spots: [4]
        })
        expect(result.decoded.kind).toBe("ambiguous")
        expect(result.decoded.distance).toBe(1)
        expect(result.outcome).toBe("noticed")
        expect(result.possibleSpots).toEqual([0, 1, 2, 3, 4])
        expect(result.candidates).toHaveLength(5)
        expect(result.located).toBeUndefined()
    })

    test("overlapping groups locate every single flip, even on the added marks", () => {
        const code = invention([
            [0, 1, 2],
            [0, 1, 3],
            [0, 2, 3]
        ])
        for (const message of ALL_WORDS) {
            for (let index = 0; index < code.codewordLength; index++) {
                const result = runSmudge(code, { message, spots: [index] })
                expect(result.correct).toBe(true)
                expect(result.outcome).toBe("fixed")
                expect(result.located).toBe(index)
                expect(result.possibleSpots).toEqual([])
            }
        }
    })

    test("a smudge can look exactly like a different valid message", () => {
        const result = runSmudge(invention([]), { message: sampleMessage, spots: [0] })
        expect(result.outcome).toBe("missed")
        expect(result.decoded).toEqual({ kind: "decoded", word: [0, 0, 1, 1], distance: 0 })
        expect(result.possibleSpots).toEqual([])
    })

    test("preserves vanished positions when an edit shortens the strip", () => {
        const damage = { message: sampleMessage, spots: [6] }
        const before = runSmudge(
            invention([
                [0, 1, 2],
                [0, 1, 3],
                [0, 2, 3]
            ]),
            damage
        )
        expect(before.located).toBe(6)
        const after = runSmudge(invention([]), damage)
        expect(after.seen).toHaveLength(7)
        expect(after.seen.at(6)).toBeUndefined()
        expect(after.correct).toBe(true)
        expect(after.blank).toBe(1)
        expect(smudgeKey({ ...damage, spots: [2, 6] })).toBe(
            smudgeKey({ ...damage, spots: [6, 2] })
        )
    })
})
