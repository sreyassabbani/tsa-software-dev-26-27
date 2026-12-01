import { expect, test } from "bun:test"
import { rehearsedDetailAnswers as answers } from "../../labs/fair-elections"
import { readDinnerSentence } from "./fair-elections-local"

const firsts = "Count up everyone’s favorite; the place with the most votes wins."

test("reads a new sentence and its tie answer without a model", () => {
    expect(readDinnerSentence(firsts)).toEqual({ kind: "needs-detail", detail: "tie-break" })
    expect(readDinnerSentence(`${firsts}\n${answers.alphabetical}`)).toMatchObject({
        kind: "readings",
        readings: [{ count: { kind: "points", points: [1] }, tieBreak: "alphabetical" }]
    })
})

test("uses the learner's point weights after asking for them", () => {
    const incomplete = "Give points for each choice."
    expect(readDinnerSentence(incomplete)).toEqual({ kind: "needs-detail", detail: "points" })
    expect(
        readDinnerSentence(
            `${incomplete}\n4 for first, 2 for second and 1 for third\n${answers.draw}`
        )
    ).toMatchObject({
        kind: "readings",
        readings: [{ count: { kind: "points", points: [4, 2, 1] }, tieBreak: "draw" }]
    })
})

test("asks about vague ideas and leaves unsupported constraints for a model", () => {
    expect(readDinnerSentence("Make it fair.")).toEqual({
        kind: "needs-detail",
        detail: "how-to-win"
    })
    expect(readDinnerSentence(`${firsts}\nUnless Pat can't go.`)).toBeUndefined()
    expect(readDinnerSentence("Give 1 point for first except for Pizza")).toBeUndefined()
    expect(readDinnerSentence("Give 5 points for second")).toBeUndefined()
    expect(readDinnerSentence("Make everyone order takeout.")).toBeUndefined()
})
