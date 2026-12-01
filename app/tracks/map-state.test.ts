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

    expect(
        result.tiles.map(({ status, next, capstone, x }) => [status, next, capstone, x])
    ).toEqual([
        ["done", false, false, 50],
        ["soon", false, false, 73],
        ["in progress", true, false, 50],
        ["done", false, true, 27]
    ])
    expect(result.done).toBe(2)
    expect(result.reached).toBe(3)
})

test("stops at the completed question when all remaining questions are previews", () => {
    const result = mapState([live("one"), soon], [finish("one")])

    expect(result.reached).toBe(0)
    expect(result.tiles.some(({ next }) => next)).toBe(false)
    expect(result.tiles.at(-1)).toMatchObject({ capstone: true, status: "soon" })
})

test("leaves the whole connector dashed for a field of previews", () => {
    expect(mapState([soon], [])).toMatchObject({ done: 0, reached: -1 })
})
