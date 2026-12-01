import { expect, test } from "bun:test"
import { judge } from "@/app/labs/secret-messages/judge"
import { createRule } from "@/labs/secret-messages"
import { familyOf, fixedDistance } from "./found"
import { foldedEras, lastEra, reachedEra, revealAfter, type SnagCard } from "./snag-progress"
import type { NoteTrail } from "./trail"
import { blankWriting, message } from "./writing"

function version(by: number) {
    const made = createRule(
        { steps: [{ kind: "move", amount: { kind: "fixed", by } }] },
        { letters: message.letters.length }
    )
    if (made.kind !== "valid") throw new Error(made.reason)
    const sentence =
        by === 1 ? "move every letter one forward" : "move every letter three places along."
    return { rule: made.rule, writing: { ...blankWriting, sentence } }
}

function judged(card: SnagCard) {
    const result = judge({ rule: card.rule, era: card.era, seed: 0, text: message.text })
    if (result.kind !== "judged") throw new Error(result.reason)
    return result
}

const first = version(1)
const attack = { kind: "attack", rule: first.rule, era: 1586 } as const
const initial: NoteTrail = [
    { kind: "note", writing: first.writing },
    { kind: "steps", ...first },
    { kind: "maya", ...first },
    attack
]

test("a break requires a changed version to be tried before the reveal", () => {
    const broken = judged(attack)
    expect(broken.outcome.kind).toBe("broken")
    const results = { 3: broken }
    expect(revealAfter(initial, results)).toBeUndefined()

    const same = { kind: "retry", rule: first.rule, era: 1586 } as const
    const unchanged: NoteTrail = [
        ...initial,
        { kind: "change", writing: first.writing },
        { kind: "steps", ...first },
        { kind: "maya", ...first },
        same
    ]
    expect(revealAfter(unchanged, { ...results, 7: judged(same) })).toBeUndefined()
})

test("the reveal quotes and matches the latest version that Snag tested", () => {
    const latest = version(3)
    const retry = { kind: "retry", rule: latest.rule, era: 1586 } as const
    const changed: NoteTrail = [
        ...initial,
        { kind: "change", writing: latest.writing },
        { kind: "steps", ...latest },
        { kind: "maya", ...latest },
        retry
    ]
    const results = { 3: judged(attack) }
    expect(revealAfter(changed, results)).toBeUndefined()
    const reveal = revealAfter(changed, { ...results, 7: judged(retry) })
    expect(reveal).toEqual({ kind: "history", ...latest })
    if (!reveal) throw new Error("Expected a reveal")
    expect(familyOf(reveal.rule)).toBe("caesar")
    expect(fixedDistance(reveal.rule)).toBe(3)
})

test("a later try folds held years and reports the first year that broke the note", () => {
    const made = createRule(
        {
            steps: [
                { kind: "move", amount: { kind: "position", from: "message", start: 1, step: 1 } }
            ]
        },
        { letters: message.letters.length }
    )
    if (made.kind !== "valid") throw new Error(made.reason)
    const later = { kind: "attack", rule: made.rule, era: lastEra, from: 1863 } as const
    const { outcome } = judged(later)
    expect(outcome.kind).toBe("broken")
    expect(reachedEra(later, outcome)).toBe(1883)
    expect(foldedEras(later, outcome)).toEqual([1863])
})
