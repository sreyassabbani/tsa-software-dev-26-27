import { expect, test } from "bun:test"
import { padLetters, secretMessages } from "./secret-messages"
import { saidByLearner } from "./secret-messages-guard"

const readings = (...steps: unknown[][]) => ({
    kind: "readings",
    readings: steps.map((list) => ({ steps: list })),
    detail: null,
    what: null
})
const move = (amount: object) => ({ kind: "move", amount })
const pad = (key: string | null = null) => move({ kind: "pad", key })
const keyword = (word: string) => move({ kind: "keyword", keyword: word, after: "repeat" })
type Keyed = { readings: { steps: { amount: { key: string } }[] }[] }
const keyOf = (result: unknown) => (result as Keyed).readings[0]?.steps[0]?.amount.key ?? ""

test("rejects data that isn't a reply", () => {
    for (const input of [null, "text", {}, { kind: "readings", readings: [] }]) {
        expect(secretMessages.validate(input, "x")).toBeUndefined()
    }
})

test("keeps only rules the constructor accepts, merged by behavior", () => {
    const reply = readings(
        [move({ kind: "fixed", by: 1 })],
        [move({ kind: "fixed", by: 27 })],
        [{ kind: "columns", columns: 400 }]
    )
    const result = secretMessages.validate(reply, "next letter")
    expect(result).toMatchObject({ kind: "readings" })
    expect(result?.kind === "readings" && result.readings.length).toBe(1)
})

test("never turns an unstated amount into a random key", () => {
    const result = secretMessages.validate(
        readings([pad()]),
        "shift each letter by a different amount"
    )
    expect(result).toEqual({ kind: "needs-detail", detail: "each-amount" })
})

test("supplies fresh random letters when the learner asks for chance", () => {
    const sentence = "roll dice for every letter and keep the list"
    const first = keyOf(secretMessages.validate(readings([pad()]), sentence))
    const second = keyOf(secretMessages.validate(readings([pad()]), sentence))
    expect(first.length).toBeGreaterThanOrEqual(padLetters)
    expect(first).toMatch(/^[A-Z]+$/)
    expect(first).not.toBe(second)
    // Letters the learner never typed are not used.
    const invented = "A".repeat(500)
    expect(keyOf(secretMessages.validate(readings([pad(invented)]), sentence))).not.toBe(invented)
})

test("accepts its own readings again, as the browser does", () => {
    const sentence = "random shifts, then add Q after every letter"
    const made = secretMessages.validate(
        readings([pad(), { kind: "decoys", every: 1, letters: "Q" }, pad()]),
        sentence
    )
    expect(made?.kind).toBe("readings")
    expect(secretMessages.validate(JSON.parse(JSON.stringify(made)), sentence)).toEqual(made)
})

test("refuses a key word the learner didn't say", () => {
    expect(secretMessages.validate(readings([keyword("SECRET")]), "use a code word")).toEqual({
        kind: "needs-detail",
        detail: "keyword"
    })
    expect(secretMessages.validate(readings([keyword("lemon")]), "use Lemon.")?.kind).toBe(
        "readings"
    )
    expect(saidByLearner("ICECREAM", "the word is ice cream")).toBe(true)
    expect(saidByLearner("CREA", "ice cream")).toBe(false)
})

test("compares random keys by what they do, not by their letters", () => {
    const made = () => {
        const result = secretMessages.validate(readings([pad()]), "random")
        return result?.kind === "readings" ? result.readings : []
    }
    expect(secretMessages.distinct?.([...made(), ...made()])).toBe(1)
})
