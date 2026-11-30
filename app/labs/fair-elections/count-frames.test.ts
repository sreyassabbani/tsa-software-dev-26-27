import { expect, test } from "bun:test"
import { evaluateRule, knownRules } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { countPlayback, dinnerCards, markBallot, playbackReason } from "./count-frames"

test("points and the matching totals appear together as ballots are marked", () => {
    const run = countPlayback(dinner, knownRules.borda)
    const { frames } = run
    const [ballot] = dinnerCards
    const [points, , totals] = frames
    if (!points || !totals || !ballot)
        throw new Error("expected at least three frames and one ballot")
    expect(markBallot(points, ballot, "Pizza")).toEqual({
        kind: "counted",
        value: "+2",
        rank: undefined
    })
    expect(points.round).toEqual(totals.round)
    expect(totals.round).toEqual(evaluateRule(dinner, knownRules.borda).rounds[0])
    expect(playbackReason(dinner, run, knownRules.borda)).toBe("Thai got 9 points.")
})

test("a dropped place stays crossed out and the next active choice gets the count", () => {
    const run = countPlayback(dinner, knownRules.irv)
    const drop = run.frames.find((frame) => frame.removed === "Thai")
    const next = run.frames.find((frame) => frame.dropped.includes("Thai") && frame.round)
    const ballot = dinnerCards.find((card) => card.label === "Fay, Gus")
    if (!drop || !next || !ballot) throw new Error("expected a removal and a recount")
    expect(markBallot(drop, ballot, "Thai").kind).toBe("dropped")
    expect(markBallot(next, ballot, "Thai").kind).toBe("dropped")
    expect(markBallot(next, ballot, "Tacos")).toEqual({ kind: "counted", value: "+1", rank: 1 })
})
