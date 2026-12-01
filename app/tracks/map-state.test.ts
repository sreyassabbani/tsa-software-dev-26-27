import { expect, test } from "bun:test"
import type { LearnerEvent } from "@/app/lib/learner-record"
import { type MapQuestion, mapState } from "./map-state"

const live = (id: string): MapQuestion => ({
    id: `question-${id}`,
    title: id,
    situation: id,
    lab: { kind: "live", route: `/labs/${id}` }
})

const soon: MapQuestion = {
    id: "preview",
    title: "Preview",
    situation: "Preview",
    lab: { kind: "soon" }
}

const finish = (labId: string): LearnerEvent => ({
    id: labId,
    labId,
    day: 0,
    kind: "question-finished",
    firstSentence: "First",
    finalSentence: "Final",
    inventor: { name: "Example", year: 2000 }
})

test("marks the first unfinished live question as next, even after a preview", () => {
    const result = mapState(
        [live("one"), soon, live("two"), live("three")],
        [
            finish("one"),
            { id: "draft", labId: "two", day: 0, kind: "rule-written" },
            finish("three")
        ]
    )

    expect(result.tiles.map(({ status }) => status)).toEqual([
        "done",
        "soon",
        "in progress",
        "done"
    ])
    expect(result.featured?.step.id).toBe("question-two")
    expect(result.done).toBe(2)
})

test("features the completed question when all remaining questions are previews", () => {
    const result = mapState([live("one"), soon], [finish("one")])

    expect(result.featured).toMatchObject({ step: { id: "question-one" }, status: "done" })
})

test("features the first preview when every question is coming soon", () => {
    expect(mapState([soon], [])).toMatchObject({
        done: 0,
        featured: { step: soon, status: "soon" }
    })
})
