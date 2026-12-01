import { expect, test } from "bun:test"
import { methodNames } from "@/labs/clap-patterns/method-names.fixtures"
import { circle, editor, folds, life, opening, reveal, snag, writing } from "./script"

test("copy fits its budget and keeps names for the reveal", () => {
    for (const heading of [
        opening.title,
        snag.title,
        reveal.title,
        reveal.relatedTitle,
        life.title
    ])
        expect(heading.split(/\s+/).length).toBeLessThanOrEqual(8)
    for (const body of [opening.body, reveal.body, reveal.relatedBody, life.body])
        expect((body.match(/[.!?](?:\s|$)/g) ?? []).length).toBe(1)
    expect(snag.line.split(/\s+/).length).toBeLessThanOrEqual(12)
    expect(snag.held.split(/\s+/).length).toBeLessThanOrEqual(12)
    expect(snag.broke(13, 5).split(/\s+/).length).toBeLessThanOrEqual(12)
    expect(JSON.stringify({ opening, writing, editor, snag, circle, folds })).not.toMatch(
        methodNames
    )
})
