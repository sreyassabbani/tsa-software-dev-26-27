import { expect, test } from "bun:test"
import { judge } from "@/app/labs/secret-messages/judge"
import { arsenal } from "@/labs/secret-messages"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { earlierFrom, replayEnding, replayRows } from "./replay"
import { message } from "./writing"

const rule = (steps: unknown[]): Rule => {
    const made = createRule({ steps }, { letters: message.letters.length })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}
const shift = rule([{ kind: "move", amount: { kind: "fixed", by: 1 } }])
const lemon = rule([
    { kind: "move", amount: { kind: "keyword", keyword: "LEMON", after: "repeat" } }
])
const knownAt = (era: number) => arsenal.knownAt(era).map(({ id }) => id)

function judged(r: Rule, era: number, every = false) {
    const made = judge({ text: message.text, rule: r, era, seed: 0, every })
    if (made.kind !== "judged") throw new Error(made.reason)
    return made
}

test("the note breaks the way the script expects", () => {
    expect(judged(shift, 1586).outcome.kind).toBe("broken")
    expect(judged(lemon, 1586).outcome.kind).toBe("survived")
    const later = judged(lemon, 1863).outcome
    expect(later.kind === "broken" && later.technique.id).toBe("kasiski")
})

test("after a change, the old clue is gone and a different one reads the note", () => {
    const before = [earlierFrom(1586, judged(shift, 1586).outcome)]
    const now = judged(lemon, 1586, true)
    const rows = replayRows(before, now.broke ?? [], knownAt)
    expect(rows).toEqual([{ technique: "letter-counting", era: 1586, before: true, now: false }])
    expect(replayEnding(before, now.outcome)).toEqual({ kind: "held-next", next: 1863 })
})

test("a try the full search skipped after an earlier break still gets its own answer", () => {
    // Counting reads the shift first, so the search never reaches later techniques by itself.
    const every = judged(shift, 1883, true).broke ?? []
    expect(every[0]).toBe("letter-counting")
    expect(every).toContain("captured-instructions")
    const rows = replayRows(
        [{ kind: "read", era: 1883, technique: "captured-instructions" }],
        every,
        knownAt
    )
    expect(rows[0]?.now).toBe(true)
})

test("a break by a technique that read an earlier version is called out as still working", () => {
    const before = [earlierFrom(1586, judged(shift, 1586).outcome)]
    expect(replayEnding(before, judged(shift, 1586).outcome)).toEqual({
        kind: "still",
        technique: "letter-counting"
    })
})

test("a year that held is one row for everything known then", () => {
    const rows = replayRows([{ kind: "held", era: 1586 }], ["kasiski"], knownAt)
    expect(rows).toEqual([{ technique: undefined, era: 1586, before: false, now: false }])
})

test("attempts on separate versions keep separate rows and recover their own clues", () => {
    const reading = earlierFrom(1586, judged(shift, 1586).outcome)
    const current = judged(shift, 1883, true)
    const rows = replayRows([reading, reading], current.broke ?? [], knownAt)
    expect(rows).toHaveLength(2)
    expect(current.proofs?.["captured-instructions"]?.kind).toBe("captured-instructions")
})
