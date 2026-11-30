import { expect, test } from "bun:test"
import { evaluateRule, knownRules } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { countPlayback, dinnerCards, markBallot } from "./count-frames"

test("points appear on the ballots before the checked totals are shown", () => {
    const { frames, winner } = countPlayback(dinner, knownRules.borda)
    const [ballot] = dinnerCards
    const [points, , totals] = frames
    if (!points || !totals || !ballot)
        throw new Error("expected at least three frames and one ballot")
    expect(markBallot(points, ballot, "Pizza")).toEqual({ kind: "counted", value: "+2" })
    expect(points.round).toBeUndefined()
    expect(totals.round).toEqual(evaluateRule(dinner, knownRules.borda).rounds[0])
    expect(winner).toBe("Thai")
})

test("a dropped place stays crossed out and the next active choice gets the count", () => {
    const run = countPlayback(dinner, knownRules.irv)
    const drop = run.frames.find((frame) => frame.removed === "Thai")
    const next = run.frames.find((frame) => frame.dropped.includes("Thai") && frame.round)
    const ballot = dinnerCards.find((card) => card.label === "Fay")
    if (!drop || !next || !ballot) throw new Error("expected a removal and a recount")
    expect(markBallot(drop, ballot, "Thai").kind).toBe("dropped")
    expect(markBallot(next, ballot, "Thai").kind).toBe("dropped")
    expect(markBallot(next, ballot, "Tacos")).toEqual({ kind: "counted", value: "+1" })
})
