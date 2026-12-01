import { describe, expect, it } from "bun:test"
import evaluation from "../../labs/ranking-web/translator-eval.json"
import { readHint } from "./hint"
import {
    rankingWeb,
    rankingWebNotes,
    rankingWebReplySchema,
    validateRankingWeb
} from "./ranking-web"

const reply = (readings: unknown[]) => ({ kind: "readings", readings, detail: null, what: null })

describe("Ranking the Web translator entry", () => {
    it("asks for the whole translator reply shape", () => {
        expect(rankingWebReplySchema.required).toEqual(["kind", "readings", "detail", "what"])
    })

    it("deduplicates direct-count readings regardless of randomJump", () => {
        const result = validateRankingWeb(
            reply([
                { linkWeight: "each-link-one", randomJump: false },
                { linkWeight: "each-link-one", randomJump: true },
                { linkWeight: "split-sender", randomJump: true }
            ]),
            "count incoming links or split across trusted links and jump"
        )
        expect(result).toEqual({
            kind: "readings",
            readings: [
                { linkWeight: "each-link-one", randomJump: false },
                { linkWeight: "split-sender", randomJump: true }
            ]
        })
    })

    it("refuses bare method names without explanation", () => {
        expect(
            validateRankingWeb(
                reply([{ linkWeight: "split-sender", randomJump: true }]),
                "Use PageRank."
            )
        ).toEqual({ kind: "named-method" })
        expect(rankingWeb.id).toBe("ranking-web")
        expect(rankingWebNotes).toContain("Never add randomJump: true")
    })

    it("validates every expected outcome in the 35+ sentence eval set", () => {
        expect(evaluation.cases.length).toBeGreaterThanOrEqual(35)
        expect(new Set(evaluation.cases.map((c) => c.id)).size).toBe(evaluation.cases.length)
        for (const testCase of evaluation.cases) {
            expect(testCase.text.length).toBeLessThanOrEqual(400)
            for (const expected of testCase.accept) {
                if ("readings" in expected) {
                    const out = validateRankingWeb(
                        { ...expected, detail: null, what: null },
                        testCase.text
                    )
                    expect(out?.kind).toBe("readings")
                } else {
                    const out = validateRankingWeb({
                        readings: null,
                        detail: null,
                        what: null,
                        ...expected
                    })
                    expect(out?.kind).toBe(expected.kind as never)
                }
            }
        }
    })

    it("blocks giveaway method names and unintroduced moves in search hints", () => {
        expect(
            readHint(
                "ranking-web",
                {
                    hint: "Have you heard of PageRank by Brin and Page?",
                    understood: [],
                    unclear: []
                },
                "Order them nicely."
            )
        ).toEqual({ kind: "fallback", understood: [], unclear: [] })

        expect(
            readHint(
                "ranking-web",
                {
                    hint: "What if pages jump at random?",
                    understood: [],
                    unclear: []
                },
                "Order them nicely."
            )
        ).toEqual({ kind: "fallback", understood: [], unclear: [] })

        expect(
            readHint(
                "ranking-web",
                {
                    hint: 'What do you mean by "nicely"?',
                    understood: [],
                    unclear: ["nicely"]
                },
                "Order them nicely."
            )
        ).toEqual({
            kind: "hint",
            hint: 'What do you mean by "nicely"?',
            understood: [],
            unclear: ["nicely"]
        })
    })
})
