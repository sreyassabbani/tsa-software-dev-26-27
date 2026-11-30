import { expect, it } from "bun:test"
import { arsenal } from "./arsenal"
import { dinnerObjection } from "./dinner-objection"
import { searchElections } from "./elections"
import { evaluateRule } from "./evaluate"
import { createInvention } from "./index"
import { knownRules } from "./known-rules"

it("searches all profiles from fewest ballots to most", () => {
    const sizes = searchElections.map(({ election }) =>
        election.groups.reduce((n, g) => n + g.count, 0)
    )
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
})
it("relabels both kinds of objection without changing the result", () => {
    for (const rule of [knownRules.plurality, knownRules.condorcet]) {
        const attack = arsenal.attack(createInvention(rule), 1951)
        if (attack.kind !== "broken") throw new Error("expected objection")
        const dinner = dinnerObjection(attack.evidence)
        expect(dinner.evidence.election.candidates).toEqual(["Pizza", "Tacos", "Thai"])
        expect(dinner.friends[0]?.name).toBe("Ana")
        expect(dinner.friends.length).toBe(
            dinner.evidence.election.groups.reduce((n, g) => n + g.count, 0)
        )
        expect(evaluateRule(dinner.evidence.election, rule).winner).toBe(
            dinner.evidence.kind === "spoiler"
                ? dinner.evidence.originalWinner
                : dinner.evidence.ruleWinner
        )
    }
})
