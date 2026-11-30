import { describe, expect, it } from "bun:test"
import { firstChoices, pointTotals } from "./ballots"
import { CY_YOUNG_2016, CY_YOUNG_2016_OFFICIAL, cyYoung2016Writers } from "./cy-young-2016"
import { evaluateRule } from "./evaluate"
import { knownRule } from "./known-rules"

describe("2016 AL Cy Young ballots", () => {
    it("keeps each writer's five choices on a separate ballot", () => {
        expect(cyYoung2016Writers).toHaveLength(30)
        expect(new Set(cyYoung2016Writers).size).toBe(30)
        expect(CY_YOUNG_2016.groups).toHaveLength(30)
        for (const group of CY_YOUNG_2016.groups) {
            expect(group.count).toBe(1)
            expect(group.ranking).toHaveLength(5)
            expect(new Set(group.ranking).size).toBe(5)
        }
    })
    it("reproduces the published points and first-choice winners", () => {
        const points = knownRule({ kind: "points", points: CY_YOUNG_2016_OFFICIAL.points })
        const first = knownRule({ kind: "points", points: [1] })
        expect(evaluateRule(CY_YOUNG_2016, points).winner).toBe(CY_YOUNG_2016_OFFICIAL.winner)
        expect(evaluateRule(CY_YOUNG_2016, first).winner).toBe("Justin Verlander")
        expect([...pointTotals(CY_YOUNG_2016, [7, 4, 3, 2, 1]).values()]).toEqual([
            137, 132, 98, 72, 40, 14, 6, 6, 3, 1, 1
        ])
        expect(firstChoices(CY_YOUNG_2016).get("Justin Verlander")).toBe(14)
    })
})
