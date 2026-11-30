import { describe, expect, test } from "bun:test"
import { condorcetWinner, firstChoices, lastPlaces } from "./ballots"
import { dinner, dinnerPlaces, friends } from "./dinner"

describe("the dinner ballots", () => {
    test("every friend ranks every place once", () => {
        for (const friend of friends)
            expect([...friend.ranking].sort()).toEqual([...dinnerPlaces].sort())
    })

    test("most first choices picks the place most friends rank last", () => {
        expect(firstChoices(dinner).get("Pizza")).toBe(3)
        expect(lastPlaces(dinner).get("Pizza")).toBe(4)
    })

    test("Thai beats each other place one-on-one", () => {
        expect(condorcetWinner(dinner)).toBe("Thai")
    })

    test("Tacos and Thai tie on first choices, so dropping the fewest needs a tie rule", () => {
        expect(firstChoices(dinner).get("Tacos")).toBe(firstChoices(dinner).get("Thai"))
    })
})
