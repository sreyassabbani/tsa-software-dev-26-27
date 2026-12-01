import { describe, expect, it } from "bun:test"
import { behaviorKey, knownRules } from "../../labs/fair-elections"
import evaluation from "../../labs/fair-elections/translator-eval.json"
import {
    fairElectionsNotes,
    fairElectionsReplySchema,
    validateFairElections
} from "./fair-elections"

const reply = (readings: unknown[]) => ({ kind: "readings", readings, detail: null, what: null })
const firsts = { kind: "points", points: [1] }

describe("Fair Elections translator entry", () => {
    it("asks for the whole reply shape", () => {
        expect(fairElectionsReplySchema.required).toEqual(["kind", "readings", "detail", "what"])
        expect(fairElectionsReplySchema.properties.kind.enum).not.toContain("not-a-cipher")
    })

    it("treats a response meant for a different lab as outside ballot counting", () => {
        expect(validateFairElections({ kind: "not-a-cipher", what: "other" })).toEqual({
            kind: "unsupported"
        })
    })

    it("keeps valid readings and merges those that behave the same", () => {
        const result = validateFairElections(
            reply([
                { count: firsts, tieBreak: "alphabetical" },
                { count: { kind: "points", points: [3] }, tieBreak: "alphabetical" },
                { count: { kind: "nonsense" }, tieBreak: "draw" }
            ])
        )
        expect(result?.kind === "readings" && result.readings.map(behaviorKey)).toEqual([
            behaviorKey(knownRules.plurality)
        ])
    })

    it("turns a missing tie-break into the engine's question", () => {
        expect(validateFairElections(reply([{ count: firsts, tieBreak: null }]))).toEqual({
            kind: "needs-detail",
            detail: "tie-break"
        })
    })

    it("passes on nothing a model wrote", () => {
        const result = validateFairElections({
            kind: "named-method",
            message: "You mean the Borda count"
        })
        expect(result).toEqual({ kind: "named-method" })
        expect(validateFairElections("sure, here you go")).toBeUndefined()
    })

    it("has about forty eval cases whose expected outcomes the engine accepts", () => {
        const { cases } = evaluation
        expect(cases.length).toBeGreaterThanOrEqual(40)
        expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length)
        for (const { text, accept } of cases) {
            expect(text.length).toBeLessThanOrEqual(400)
            for (const outcome of accept) {
                if (!("readings" in outcome)) {
                    expect(validateFairElections(outcome)?.kind).toBe(outcome.kind as never)
                    continue
                }
                const result = validateFairElections(outcome)
                expect(result?.kind).toBe("readings")
            }
        }
    })

    it("lists only expected rules that behave differently", () => {
        for (const { accept } of evaluation.cases) {
            for (const outcome of accept) {
                if (!("readings" in outcome) || !outcome.readings) continue
                const result = validateFairElections(outcome)
                expect(result?.kind === "readings" && result.readings).toHaveLength(
                    outcome.readings.length
                )
            }
        }
    })

    it("tells the model never to choose a tie-break", () => {
        expect(fairElectionsNotes).toContain("Never choose one")
    })
})

it("answers the dinner rehearsal offline without inventing missing details", async () => {
    const { createTranslate } = await import("./client")
    const translate = createTranslate({
        fetch: async () => {
            throw new Error("offline")
        }
    })
    for (const text of [
        "whichever place gets the most first choices",
        "give 2 points for first, 1 for second",
        "drop the place with the fewest first choices and repeat"
    ])
        expect(await translate("fair-elections", text)).toEqual({
            kind: "needs-detail",
            detail: "tie-break"
        })
    expect(
        await translate("fair-elections", "the place that beats every other place head to head")
    ).toEqual({ kind: "needs-detail", detail: "nobody-beats-all" })
    const ambiguous = await translate(
        "fair-elections",
        "pick the place nobody hates, ties by alphabet"
    )
    expect(ambiguous.kind === "readings" && ambiguous.readings).toHaveLength(2)
})

it("completes the rehearsed detail chains offline", async () => {
    const { createTranslate } = await import("./client")
    const { rehearsedDetailAnswers: answers } = await import("../../labs/fair-elections")
    const translate = createTranslate({
        fetch: async () => {
            throw new Error("offline")
        }
    })
    const sentences = [
        "whichever place gets the most first choices",
        "give 2 points for first, 1 for second",
        "drop the place with the fewest first choices and repeat"
    ]
    for (const sentence of sentences)
        for (const tie of [answers.alphabetical, answers.draw]) {
            expect((await translate("fair-elections", `${sentence} ${tie}`)).kind).toBe("readings")
        }
    const head = "the place that beats every other place head to head"
    for (const fallback of [answers.firstChoices, answers.points])
        for (const tie of [answers.alphabetical, answers.draw]) {
            expect(await translate("fair-elections", `${head} ${fallback}`)).toEqual({
                kind: "needs-detail",
                detail: "tie-break"
            })
            expect((await translate("fair-elections", `${head} ${fallback} ${tie}`)).kind).toBe(
                "readings"
            )
            expect((await translate("fair-elections", `${head} ${tie} ${fallback}`)).kind).toBe(
                "readings"
            )
        }
})
