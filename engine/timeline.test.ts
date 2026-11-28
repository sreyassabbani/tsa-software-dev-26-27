import { describe, expect, test } from "bun:test"
import {
    BEAT_BUDGET_MS,
    createTimeline,
    fillSlots,
    playheadAt,
    type Scene,
    sceneStartMs
} from "./timeline"

const title = (id: string, durationMs: number, caption = "A caption"): Scene => ({
    id,
    durationMs,
    caption,
    visual: { kind: "title", text: id }
})

describe("createTimeline", () => {
    test("adds up scene durations", () => {
        const timeline = createTimeline("open", [title("a", 3000), title("b", 4000)])
        expect(timeline.totalMs).toBe(7000)
    })

    test("refuses a beat that runs past its budget", () => {
        expect(() => createTimeline("crux", [title("a", BEAT_BUDGET_MS.crux + 1)])).toThrow(
            RangeError
        )
    })

    test("refuses empty timelines, duplicate ids, bad durations and missing captions", () => {
        expect(() => createTimeline("open", [])).toThrow(RangeError)
        expect(() => createTimeline("open", [title("a", 1000), title("a", 1000)])).toThrow(
            RangeError
        )
        expect(() => createTimeline("open", [title("a", 0)])).toThrow(RangeError)
        expect(() => createTimeline("open", [title("a", 1000, "  ")])).toThrow(RangeError)
    })
})

describe("playheadAt", () => {
    const timeline = createTimeline("reveal", [title("a", 1000), title("b", 3000)])

    test("finds the scene and the progress through it", () => {
        expect(playheadAt(timeline, 0)).toMatchObject({ index: 0, sceneProgress: 0, done: false })
        expect(playheadAt(timeline, 2500)).toMatchObject({
            index: 1,
            sceneElapsedMs: 1500,
            sceneProgress: 0.5,
            done: false
        })
    })

    test("holds on the last scene once finished", () => {
        expect(playheadAt(timeline, 99_999)).toMatchObject({
            index: 1,
            sceneProgress: 1,
            done: true
        })
    })

    test("knows where each scene starts", () => {
        expect(sceneStartMs(timeline, 1)).toBe(1000)
        expect(() => sceneStartMs(timeline, 2)).toThrow(RangeError)
    })
})

describe("fillSlots", () => {
    test("puts the learner's own values into captions", () => {
        const timeline = createTimeline("reveal", [title("a", 1000, "Your key was {key}.")])
        const filled = fillSlots(timeline, { key: "LEMON" })
        expect(filled.scenes[0]?.caption).toBe("Your key was LEMON.")
    })

    test("refuses to show a raw placeholder", () => {
        const timeline = createTimeline("reveal", [title("a", 1000, "Your key was {key}.")])
        expect(() => fillSlots(timeline, {})).toThrow(RangeError)
    })
})

test("playhead rejects non-finite elapsed times", () => {
    const timeline = createTimeline("open", [title("a", 1000)])
    for (const elapsed of [NaN, Infinity, -Infinity]) {
        expect(() => playheadAt(timeline, elapsed)).toThrow(RangeError)
    }
})
