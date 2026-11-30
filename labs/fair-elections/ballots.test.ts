import { describe, expect, it } from "bun:test"
import { condorcetWinner, lastPlaces, matchupWins, pointTotals, withoutCandidate } from "./ballots"
import {
    BURLINGTON_2009_TOTAL_BALLOTS,
    BURLINGTON_FINALISTS,
    BURLINGTON_FINALISTS_BALLOTS
} from "./burlington"
import { lettered } from "./elections"
import { burlingtonSource } from "./history"

describe("ranked ballots", () => {
    const election = lettered([
        ["ABC", 3],
        ["B", 2]
    ])

    it("gives points only to listed places", () => {
        expect([...pointTotals(election, [2, 1])]).toEqual([
            ["A", 6],
            ["B", 7],
            ["C", 0]
        ])
    })

    it("adds fractions without losing equal totals", () => {
        const equal = lettered([
            ["A", 3],
            ["B", 1]
        ])
        const totals = pointTotals(equal, [0.1])
        expect(totals.get("A")).toBe(0.3)
    })

    it("puts every candidate left off a ballot last", () => {
        expect([...lastPlaces(election)]).toEqual([
            ["A", 2],
            ["B", 0],
            ["C", 5]
        ])
    })

    it("counts an even matchup as half a win", () => {
        expect([
            ...matchupWins(
                lettered([
                    ["ABC", 1],
                    ["BAC", 1]
                ])
            )
        ]).toEqual([
            ["A", 1.5],
            ["B", 1.5],
            ["C", 0]
        ])
    })

    it("reconstructs the published one-on-one winner on Burlington", () => {
        expect(condorcetWinner(BURLINGTON_FINALISTS)).toBe("Andy Montroll")
    })

    it("removes a candidate and any ballot left empty", () => {
        const reduced = withoutCandidate(election, "B")
        expect(reduced.candidates).toEqual(["A", "C"])
        expect(reduced.groups).toEqual([{ ranking: ["A", "C"], count: 3 }])
    })
})

describe("the reconstructed Burlington profile", () => {
    it("holds the ballots that still marked a finalist, not the original 8,980", () => {
        expect(BURLINGTON_FINALISTS_BALLOTS).toBe(8829)
        expect(BURLINGTON_2009_TOTAL_BALLOTS - BURLINGTON_FINALISTS_BALLOTS).toBe(151)
    })

    it("says it is reconstructed and cites where the counts and real ballots are", () => {
        expect(burlingtonSource.label).toMatch(/reconstructed/i)
        expect(burlingtonSource.source).toStartWith("https://")
        expect(burlingtonSource.ballotsSource).toContain("preflib")
    })
})
