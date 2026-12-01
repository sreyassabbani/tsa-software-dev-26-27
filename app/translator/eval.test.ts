import { describe, expect, test } from "bun:test"
import fairCases from "../../labs/fair-elections/translator-eval.json"
import telegramCases from "../../labs/secret-messages/translator-eval.json"
import tornQrCases from "../../labs/torn-qr/translator-eval.json"
import { clapPatterns } from "./clap-patterns"
import demoCache from "./demo-cache.json"
import { type EvalCase, expectedOf, expectedReadings, matches, percentile, readCase } from "./eval"
import { fairElections } from "./fair-elections"
import { maxSentence, normalizeSentence } from "./request"
import { secretMessages } from "./secret-messages"
import { tornQr } from "./torn-qr"
import { treatmentComparison } from "./treatment-comparison"

const lab = secretMessages as never as Parameters<typeof matches>[0]
const cases = telegramCases.cases as readonly EvalCase[]

describe("the telegram eval set", () => {
    test("has about sixty different sentences that fit the cap", () => {
        expect(cases.length).toBeGreaterThanOrEqual(55)
        expect(new Set(cases.map(({ text }) => normalizeSentence(text))).size).toBe(cases.length)
        for (const { text } of cases) expect(text.length).toBeLessThanOrEqual(maxSentence)
    })

    test("only expects readings the constructor accepts", () => {
        for (const testCase of cases) {
            for (const expected of expectedOf(testCase)) {
                if (expected.kind !== "readings") continue
                expect([
                    testCase.text,
                    expectedReadings(lab, expected, testCase.text)?.length
                ]).toEqual([testCase.text, expected.readings.length])
            }
        }
    })
})

test("the Torn QR eval set is one the runner can score", () => {
    const torn = tornQr as never as Parameters<typeof matches>[0]
    for (const testCase of tornQrCases.cases as readonly EvalCase[]) {
        expect(testCase.category).toBeString()
        for (const expected of expectedOf(testCase)) {
            if (expected.kind !== "readings") continue
            const accepted = expectedReadings(torn, expected, testCase.text)
            expect([testCase.text, accepted?.length]).toEqual([
                testCase.text,
                expected.readings.length
            ])
        }
    }
})

test("reads the Fair Elections cases, which list what they accept", () => {
    const voting = fairElections as never as Parameters<typeof matches>[0]
    for (const testCase of fairCases.cases.map(readCase)) {
        for (const expected of expectedOf(testCase)) {
            if (expected.kind !== "readings") continue
            const accepted = expectedReadings(voting, expected, testCase.text)
            expect([testCase.text, accepted !== undefined]).toEqual([testCase.text, true])
        }
    }
})

describe("the rehearsed sentences", () => {
    const translators = [
        ["secret-messages", secretMessages],
        ["fair-elections", fairElections],
        ["torn-qr", tornQr],
        ["clap-patterns", clapPatterns],
        ["treatment-comparison", treatmentComparison]
    ] as const
    test("are stored normalized and still pass the checks", () => {
        for (const [labId, translator] of translators) {
            const sentences: Record<string, unknown> = demoCache[labId]
            for (const [sentence, reply] of Object.entries(sentences)) {
                expect(sentence).toBe(normalizeSentence(sentence))
                const result = (
                    translator as {
                        validate: (r: unknown, t: string) => { kind: string } | undefined
                    }
                ).validate(reply, sentence)
                expect([sentence, result?.kind]).toEqual([
                    sentence,
                    (reply as { kind: string }).kind as never
                ])
            }
        }
    })

    test("read the Fair Elections demo sentences as the eval's accepted rules", () => {
        const replies: Record<string, unknown> = demoCache["fair-elections"]
        for (const id of ["first-only-weighted", "firsts-next-choices"]) {
            const testCase = fairCases.cases.find((item) => item.id === id)
            if (!testCase) throw new Error(`missing eval case: ${id}`)
            const result = fairElections.validate(replies[normalizeSentence(testCase.text)])
            expect(matches(fairElections as never, readCase(testCase), result as never)).toBe(true)
        }
    })

    test("read the Torn QR demo sentences as the eval's accepted rules", () => {
        const replies: Record<string, unknown> = demoCache["torn-qr"]
        for (const [sentence, reply] of Object.entries(replies)) {
            const testCase = (tornQrCases.cases as readonly EvalCase[]).find(
                ({ text }) => normalizeSentence(text) === sentence
            )
            if (!testCase) throw new Error(`missing Torn QR eval case: ${sentence}`)
            const result = tornQr.validate(reply)
            expect(matches(tornQr as never, testCase, result as never)).toBe(true)
        }
    })
})

describe("scoring", () => {
    const move = (by: number) => ({ steps: [{ kind: "move", amount: { kind: "fixed", by } }] })
    const testCase: EvalCase = {
        category: "c",
        text: "t",
        expect: { kind: "readings", readings: [move(3), move(23)] }
    }
    const actual = (...rules: unknown[]) => {
        const result = secretMessages.validate({ kind: "readings", readings: rules }, "t")
        if (!result) throw new Error("not a reply")
        return result
    }

    test("needs the same set of behaviors, however written and ordered", () => {
        const twoSteps = { steps: [move(1).steps[0], move(2).steps[0]] }
        expect(matches(lab, testCase, actual(move(23), twoSteps))).toBe(true)
        expect(matches(lab, testCase, actual(move(3)))).toBe(false)
        expect(matches(lab, testCase, actual(move(3), move(23), move(4)))).toBe(false)
    })

    test("accepts any listed outcome", () => {
        const either: EvalCase = {
            category: "c",
            text: "t",
            expect: [
                { kind: "needs-detail", detail: ["keyword", "shift-amount"] },
                { kind: "named-method" }
            ]
        }
        expect(matches(lab, either, { kind: "named-method" })).toBe(true)
        expect(matches(lab, either, { kind: "needs-detail", detail: "keyword" })).toBe(true)
        expect(matches(lab, either, { kind: "unsupported" })).toBe(false)
    })

    test("takes nearest-rank percentiles", () => {
        const times = [5, 1, 4, 2, 3, 10, 9, 8, 7, 6]
        expect([percentile(times, 0.5), percentile(times, 0.95)]).toEqual([5, 10])
        expect(percentile([], 0.5)).toBeUndefined()
    })
})
