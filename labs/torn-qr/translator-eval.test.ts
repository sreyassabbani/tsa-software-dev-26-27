/** The expected answers must themselves be things the engine can say. The model isn't called. */
import { expect, test } from "bun:test"
import { qrDetailKeys } from "./details"
import { mergeQrReadings } from "./readings"
import type { QrRule } from "./rule"
import { createQrRule } from "./rule-create"
import evals from "./translator-eval.json"

test("about 40 different phrasings", () => {
    expect(evals.cases.length).toBeGreaterThanOrEqual(40)
    expect(new Set(evals.cases.map(({ text }) => text)).size).toBe(evals.cases.length)
    for (const { text } of evals.cases) expect(text.length).toBeLessThanOrEqual(400)
})

test("every expected reading is valid and behaves unlike its neighbors", () => {
    for (const { text, expect: wanted } of evals.cases) {
        if (!("readings" in wanted) || !wanted.readings) continue
        const rules: QrRule[] = wanted.readings.map((input) => {
            const made = createQrRule(input)
            if (made.kind !== "valid") throw new Error(`${text}: ${made.reason}`)
            return made.rule
        })
        expect(mergeQrReadings(rules)).toHaveLength(rules.length)
    }
})

test("every expected question exists", () => {
    for (const { expect: wanted } of evals.cases) {
        if ("detail" in wanted) expect(qrDetailKeys as readonly unknown[]).toContain(wanted.detail)
    }
})
