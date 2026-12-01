import { expect, test } from "bun:test"
import { evaluateRule, knownRules } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { lettered } from "@/labs/fair-elections/elections"
import { knownRule } from "@/labs/fair-elections/known-rules"
import {
    countPlayback,
    dinnerCards,
    electionCards,
    markBallot,
    playbackReason
} from "./count-frames"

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
    const ballot = dinnerCards.find((card) => card.label === "Fay")
    if (!drop || !next || !ballot) throw new Error("expected a removal and a recount")
    expect(markBallot(drop, ballot, "Thai").kind).toBe("dropped")
    expect(markBallot(next, ballot, "Thai").kind).toBe("dropped")
    expect(markBallot(next, ballot, "Tacos")).toEqual({ kind: "counted", value: "+1", rank: 1 })
})

test("a tie counts only second choices for the tied places", () => {
    const election = lettered([
        ["ABC", 1],
        ["ACB", 2],
        ["BCA", 3]
    ])
    const rule = knownRule({ kind: "points", points: [1] }, "next-choices")
    const run = countPlayback(election, rule)
    const frame = run.frames.at(-1)
    if (!frame) throw new Error("expected a tie frame")
    expect(frame.round).toEqual({
        measure: "second-choices",
        place: 1,
        scores: [
            { candidate: "B", score: 1 },
            { candidate: "A", score: 0 }
        ]
    })
    expect(markBallot(frame, { label: "Friend", choices: ["A", "B", "C"] }, "B").kind).toBe(
        "counted"
    )
    expect(markBallot(frame, { label: "Friend", choices: ["A", "C", "B"] }, "C").kind).toBe("plain")
    expect(playbackReason(election, run, rule)).toBe("1 friend ranked B 2nd. That broke the tie.")
})

test("shows each friend separately in a new example", () => {
    const cards = electionCards({
        candidates: ["Pizza", "Tacos", "Thai"],
        groups: [
            { ranking: ["Pizza", "Tacos", "Thai"], count: 3 },
            { ranking: ["Tacos", "Thai", "Pizza"], count: 2 },
            { ranking: ["Thai", "Tacos", "Pizza"], count: 2 }
        ]
    })
    expect(cards.map((card) => card.label)).toEqual([
        "Ana",
        "Ben",
        "Cal",
        "Dee",
        "Eli",
        "Fay",
        "Gus"
    ])
    expect(cards.map((card) => card.choices[0])).toEqual([
        "Pizza",
        "Pizza",
        "Pizza",
        "Tacos",
        "Tacos",
        "Thai",
        "Thai"
    ])
})
