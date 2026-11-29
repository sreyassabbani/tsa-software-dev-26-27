import { describe, expect, test } from "bun:test"
import {
    clampSpeed,
    MS_PER_WORD,
    paceForReading,
    readingMs,
    SETTLE_MS,
    SPEEDS,
    wordCount
} from "./pace"
import { createTimeline, playheadAt, type Scene } from "./timeline"

const scene = (caption: string, durationMs = 1000): Scene => ({
    id: caption,
    durationMs,
    caption,
    visual: { kind: "glyphs", rows: ["ABC DEF"] }
})

describe("reading pace", () => {
    test("counts words, not punctuation or arrows", () => {
        expect(wordCount("Bell Labs · 1947 → done.")).toBe(4)
        expect(wordCount("   ")).toBe(0)
    })

    test("more text holds a scene longer", () => {
        const short = readingMs(scene("One two"))
        const long = readingMs(scene("One two three four five six"))
        expect(long - short).toBe(4 * MS_PER_WORD)
        expect(short).toBe(SETTLE_MS + 2 * MS_PER_WORD)
    })

    test("never cuts a scene shorter than its author set", () => {
        expect(readingMs(scene("Hi", 60_000))).toBe(60_000)
    })

    test("title, compare and tally text counts as reading", () => {
        const titled: Scene = {
            ...scene("Hi"),
            visual: { kind: "title", kicker: "A B", text: "C" }
        }
        expect(readingMs(titled)).toBe(SETTLE_MS + 4 * MS_PER_WORD)
    })

    test("a paced timeline keeps its scenes and may pass the authoring budget", () => {
        const words = Array.from({ length: 40 }, (_, i) => `w${i}`).join(" ")
        const timeline = createTimeline("crux", [scene(words, 4000), scene("End", 3000)])
        const paced = paceForReading(timeline)
        expect(paced.scenes.map((s) => s.id)).toEqual(timeline.scenes.map((s) => s.id))
        expect(paced.totalMs).toBe(paced.scenes.reduce((sum, s) => sum + s.durationMs, 0))
        expect(paced.totalMs).toBeGreaterThan(timeline.totalMs)
        expect(playheadAt(paced, paced.totalMs).done).toBe(true)
    })

    test("speeds snap to the slider's steps and stay in range", () => {
        expect(clampSpeed(1.3)).toBe(1.25)
        expect(clampSpeed(9)).toBe(SPEEDS.max)
        expect(clampSpeed(0)).toBe(SPEEDS.min)
        expect(clampSpeed(Number.NaN)).toBe(SPEEDS.standard)
    })
})
