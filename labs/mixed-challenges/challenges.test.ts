import { expect, test } from "bun:test"
import { challenges } from "./challenges"
import { countRemaining, possibleBins } from "./records"

test("keeps the visible bin numbers and changes only the case slip's provenance", () => {
    const first = challenges[0].records
    const second = challenges[3].records
    expect(first.map(({ bin }) => bin)).toEqual(second.map(({ bin }) => bin))
    expect(first[0]).toEqual(second[0])
    expect(first[2]).toEqual(second[2])
    expect(possibleBins(first)).toEqual([3, 8])
    expect(possibleBins(second)).toEqual([3])
})

test("keeps first-choice counts and changes which destination is supported", () => {
    const first = challenges[1].ballots
    const second = challenges[4].ballots
    const favorites = (ballots: typeof first) =>
        ballots.map(({ count, ranking }) => [ranking[0], count])
    expect(favorites(first)).toEqual(favorites(second))
    expect(first.slice(1)).toEqual(second.slice(1))
    expect(countRemaining(first)).toEqual({ Park: 4, Pier: 8 })
    expect(countRemaining(second)).toEqual({ Park: 9, Pier: 3 })
})

test("separates both pairs with unrelated problems", () => {
    expect(challenges.map(({ kind }) => kind)).toEqual([
        "checkout",
        "trip",
        "pickup",
        "checkout",
        "trip"
    ])
    expect(challenges[0].prompt).toBe(challenges[3].prompt)
    expect(challenges[1].prompt).toBe(challenges[4].prompt)
})
