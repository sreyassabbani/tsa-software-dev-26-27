import { expect, test } from "bun:test"
import { judge } from "@/app/labs/secret-messages/judge"
import {
    appendLearnerEvents,
    learnerIdeas,
    questionStatus,
    readLearnerRecord
} from "@/app/lib/learner-record"
import { createRule } from "@/labs/secret-messages/rule-create"
import { noteFinished, noteLearnerEvents } from "./learner-events"
import type { NoteTrail } from "./trail"
import { blankWriting, message } from "./writing"

test("resuming or replaying the same note earns each event once", () => {
    const writing = { ...blankWriting, sentence: "Move every letter one forward." }
    const made = createRule(
        { steps: [{ kind: "move", amount: { kind: "fixed", by: 1 } }] },
        { letters: message.letters.length }
    )
    if (made.kind !== "valid") throw new Error(made.reason)
    const { rule } = made
    const outcome = judge({ rule, text: message.text, seed: 0, era: 1586 })
    if (outcome.kind !== "judged") throw new Error(outcome.reason)
    const trail: NoteTrail = [
        { kind: "note", writing },
        { kind: "steps", writing, rule },
        { kind: "maya", writing, rule },
        { kind: "attack", rule, era: 1586 },
        { kind: "history", writing, rule }
    ]
    const beforeRead: NoteTrail = [...trail, { kind: "elsewhere", rule }]
    expect(noteFinished(beforeRead, "run", 1)).toEqual([])
    const afterRead: NoteTrail = [...beforeRead, { kind: "finished", rule }]
    const events = noteLearnerEvents(afterRead, { 3: outcome }, "run", 1)
    expect(events.map(({ kind }) => kind)).toEqual(["rule-written", "snag-broke", "inventor-met"])
    const finished = noteFinished(afterRead, "run", 1)
    const record = appendLearnerEvents([...events, ...finished], [...events, ...finished])
    expect(record).toHaveLength(4)
    expect(questionStatus(record, "telegram")).toBe("done")
})

test("a learner can finish and save an idea without a historical match", () => {
    const writing = { ...blankWriting, sentence: "Write the whole note backwards." }
    const made = createRule(
        { steps: [{ kind: "reverse", unit: "message" }] },
        { letters: message.letters.length }
    )
    if (made.kind !== "valid") throw new Error(made.reason)
    const { rule } = made
    const trail: NoteTrail = [
        { kind: "note", writing },
        { kind: "steps", writing, rule },
        { kind: "maya", writing, rule },
        { kind: "attack", rule, era: 1586 },
        { kind: "attack", rule, era: 1925, from: 1863 },
        { kind: "history", writing, rule },
        { kind: "elsewhere", rule },
        { kind: "finished", rule }
    ]
    const record = readLearnerRecord(noteFinished(trail, "run", 1))
    expect(questionStatus(record, "telegram")).toBe("done")
    expect(learnerIdeas(record)).toMatchObject([{ sentence: writing.sentence }])
    expect(learnerIdeas(record)[0]?.name).toBeUndefined()
})
