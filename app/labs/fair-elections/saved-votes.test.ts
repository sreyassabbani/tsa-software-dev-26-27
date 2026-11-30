import { expect, spyOn, test } from "bun:test"
import { arsenal, knownRules } from "@/labs/fair-elections"
import { checkKey, compareVote, restoreVotes, tryDinnerGroups } from "./saved-votes"

test("restores distinct votes with the rule that first brought up each objection", () => {
    const votes = restoreVotes([knownRules.plurality, knownRules.borda])
    const [sevenFriends, fiveFriends] = votes
    if (!sevenFriends || !fiveFriends) throw new Error("expected two different votes")

    const original = compareVote(knownRules.borda, sevenFriends)
    expect(original.before.result.winner).toBe("Pizza")
    expect(original.now.result.winner).toBe("Tacos")
    expect(original.now.passed).toBe(true)

    const next = compareVote(knownRules.borda, fiveFriends)
    expect(next.before.result.winner).toBe("Tacos")
    expect(next.now.passed).toBe(false)
    const extended = restoreVotes([knownRules.plurality, knownRules.borda, knownRules.borda])
    expect(extended.slice(0, 2)).toEqual([...votes])
    expect(new Set(extended.map(({ check }) => checkKey(check))).size).toBe(extended.length)
})

test("tries every technique even when the first one finds an example", () => {
    const attempts = arsenal.techniques.map((technique) => spyOn(technique, "attempt"))
    try {
        expect(tryDinnerGroups(knownRules.plurality, [])).toMatchObject({
            objection: { kind: "condorcet-failure" },
            held: false
        })
        for (const attempt of attempts) expect(attempt).toHaveBeenCalledTimes(1)
    } finally {
        for (const attempt of attempts) attempt.mockRestore()
    }
})
