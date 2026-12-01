import { expect, test } from "bun:test"
import { readSecretSentence } from "./secret-messages-local"

test("reads ordinary single-step sentences without a model", () => {
    expect(readSecretSentence("I'd swap each letter for the next one.")).toMatchObject({
        kind: "readings",
        readings: [{ steps: [{ kind: "move", amount: { kind: "fixed", by: 1 } }] }]
    })
    expect(readSecretSentence("write it backwards")).toMatchObject({
        kind: "readings",
        readings: [
            { steps: [{ kind: "reverse", unit: "message" }] },
            { steps: [{ kind: "reverse", unit: "word" }] }
        ]
    })
})

test("keeps missing details and accepts a learner's own follow-up", () => {
    expect(readSecretSentence("use a code word")).toEqual({
        kind: "needs-detail",
        detail: "what-happens"
    })
    expect(readSecretSentence("shift each letter")).toEqual({
        kind: "needs-detail",
        detail: "shift-amount"
    })
    expect(
        readSecretSentence("shift each letter How many places does a letter move? two back")
    ).toMatchObject({
        kind: "readings",
        readings: [{ steps: [{ kind: "move", amount: { kind: "fixed", by: 24 } }] }]
    })
    expect(
        readSecretSentence(
            "make it look weird What happens to the letter E? write the note backwards"
        )
    ).toMatchObject({
        kind: "readings",
        readings: [{ steps: [{ kind: "reverse", unit: "message" }] }]
    })
    expect(readSecretSentence("change all the letters")).toEqual({
        kind: "needs-detail",
        detail: "what-happens"
    })
})

test("lets the model handle sentences with qualifications or additional moves", () => {
    expect(readSecretSentence("write it backwards except for the first word")).toBeUndefined()
    expect(readSecretSentence("do not move every letter one forward")).toBeUndefined()
    expect(readSecretSentence("replace every letter with the next one, then add Z")).toBeUndefined()
    expect(readSecretSentence("hide the note in my pocket")).toBeUndefined()
})
