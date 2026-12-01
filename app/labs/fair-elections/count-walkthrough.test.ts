import { expect, test } from "bun:test"
import { knownRules } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { countPlayback, dinnerCards } from "./count-frames"
import { countWalkthrough } from "./count-walkthrough"

test("counts one friend at a time and finishes with the actual totals", () => {
    const run = countPlayback(dinner, knownRules.borda)
    const frames = countWalkthrough(run.frames, dinnerCards)
    const count = frames.filter((frame) => frame.countedThrough !== undefined)
    expect(count.map((frame) => frame.countedThrough)).toEqual([-1, 0, 1, 2, 3, 4, 5, 6])
    expect(count[0]?.round?.scores.every(({ score }) => score === 0)).toBe(true)
    expect(count[1]?.round?.scores.find(({ candidate }) => candidate === "Pizza")?.score).toBe(2)
    expect(count.at(-1)?.round?.scores).toEqual(run.frames[0]?.round?.scores)
})
