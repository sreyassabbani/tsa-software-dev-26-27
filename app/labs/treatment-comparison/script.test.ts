import { describe, expect, test } from "bun:test"
import { methodNames } from "@/labs/treatment-comparison"
import { folds, life, opening, reading, reveal, snag } from "./script"

describe("treatment copy", () => {
    test("fits the text budget", () => {
        for (const title of [opening.title, reading.title, snag.title, reveal.title, life.title])
            expect(title.split(/\s+/).length).toBeLessThanOrEqual(8)
        for (const body of [opening.body, reading.body, snag.body, reveal.body, life.body])
            expect(body.match(/[.!?]/g)?.length).toBe(1)
        for (const line of [snag.nullEffect, snag.alternating, snag.reversal, snag.shuffle])
            expect(line.split(/\s+/).length).toBeLessThanOrEqual(12)
    })
    test("does not name methods before the reveal", () => {
        for (const text of Object.values({ ...opening, ...reading, ...snag, ...folds }))
            expect(text).not.toMatch(methodNames)
    })
})
