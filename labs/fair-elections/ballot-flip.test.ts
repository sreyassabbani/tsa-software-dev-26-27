import { expect, test } from "bun:test"
import { applyBallotSwaps, smallestBallotFlip } from "./ballot-flip"
import { CY_YOUNG_2016 as election } from "./cy-young-2016"
import { evaluateRule } from "./evaluate"
import { knownRule, knownRules } from "./known-rules"

test("one real ballot swap flips the two-points-for-first rule", () => {
    const rule = knownRules.borda
    const before = JSON.stringify(election)
    const flip = smallestBallotFlip(election, rule)
    if (!flip) throw Error("expected a flip")
    expect(flip.swaps).toHaveLength(1)
    expect(evaluateRule(election, rule).winner).toBe("Rick Porcello")
    expect(evaluateRule(applyBallotSwaps(election, flip.swaps), rule).winner).toBe(flip.winner)
    expect(flip.winner).toBe("Justin Verlander")
    expect(JSON.stringify(election)).toBe(before)
    expect(smallestBallotFlip(election, rule)).toEqual(flip)
})

test("the first-choice leader needs four swaps when names break ties", () => {
    const flip = smallestBallotFlip(election, knownRules.plurality)
    if (!flip) throw Error("expected a flip")
    // A swap can close at most two votes of Verlander's six-vote lead.
    // With three, his name still wins a tie.
    expect(flip.swaps).toHaveLength(4)
    expect(flip.winner).toBe("Rick Porcello")
    expect(evaluateRule(applyBallotSwaps(election, flip.swaps), knownRules.plurality).winner).toBe(
        flip.winner
    )
})

test("the same search works with rounds and partial ballots", () => {
    const flip = smallestBallotFlip(election, knownRules.irv)
    if (!flip) throw Error("expected a flip")
    expect(flip.swaps).toHaveLength(1)
    expect(evaluateRule(applyBallotSwaps(election, flip.swaps), knownRules.irv).winner).toBe(
        flip.winner
    )
})

test("swaps keep five names per ballot even when one pitcher was left off", () => {
    const rule = knownRule({ kind: "points", points: [1, 1, 1, 1, 1] })
    const flip = smallestBallotFlip(election, rule)
    if (!flip) throw Error("expected a flip")
    expect(flip.swaps).toHaveLength(1)
    for (const { index, ranking } of flip.swaps) {
        expect(ranking).toHaveLength(5)
        const old = election.groups[index]?.ranking
        expect(ranking.filter((name) => !old?.includes(name))).toHaveLength(1)
    }
})

test("can report that no swap changes a rule that only counts sixth place", () => {
    const points = [0, 0, 0, 0, 0, 1]
    expect(smallestBallotFlip(election, knownRule({ kind: "points", points }))).toBeUndefined()
    expect(
        smallestBallotFlip(
            election,
            knownRule({
                kind: "rounds",
                remove: { kind: "fewest-points", points },
                until: "one-left"
            })
        )
    ).toBeUndefined()
})
