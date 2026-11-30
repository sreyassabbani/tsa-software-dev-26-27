/** The rehearsed demonstration: a learner's own points rule, a counterexample anyone can check. */
import { describe, expect, it } from "bun:test"
import { arsenal } from "./arsenal"
import { condorcetWinner } from "./ballots"
import { cruxFor } from "./beats"
import { buildDraft, newPart } from "./draft"
import { createInvention } from "./index"
import { methodNames } from "./method-names.fixtures"
import { behaviorKey } from "./readings"
import { createVotingRule } from "./rule-create"
import evaluation from "./translator-eval.json"

/** What the learner types by hand: "Points for places", 2 then 1, ties A to Z. */
function handBuiltRule() {
    const draft = {
        parts: [{ ...newPart("points"), points: ["2", "1"] }],
        tieBreak: "alphabetical"
    } as const
    const built = buildDraft(draft)
    if (built.kind !== "rule") throw new Error("expected a rule")
    const made = createVotingRule(built.input)
    if (made.kind !== "valid") throw new Error("expected a valid rule")
    return made.rule
}

describe("the rehearsed demonstration", () => {
    const outcome = arsenal.attack(createInvention(handBuiltRule()), 1785)

    it("breaks a 2-then-1 points rule on 5 voters and 2 kinds of ballot", () => {
        expect(outcome.kind).toBe("broken")
        if (outcome.kind !== "broken") return
        const { evidence } = outcome
        expect(evidence.kind).toBe("condorcet-failure")
        expect(evidence.election.candidates).toHaveLength(3)
        expect(evidence.election.groups).toHaveLength(2)
        expect(evidence.election.groups.reduce((sum, group) => sum + group.count, 0)).toBe(5)
    })

    it("is checkable by eye: A beats B and C three to two, yet the rule picks B", () => {
        if (outcome.kind !== "broken" || outcome.evidence.kind !== "condorcet-failure") {
            throw new Error("expected the one-on-one failure")
        }
        const { election, condorcetWinner: beatsAll, ruleWinner } = outcome.evidence
        expect(election.groups).toEqual([
            { ranking: ["A", "B", "C"], count: 3 },
            { ranking: ["B", "C", "A"], count: 2 }
        ])
        expect(condorcetWinner(election)).toBe("A")
        expect([beatsAll, ruleWinner]).toEqual(["A", "B"])
    })

    it("is the same rule the words 'first place is worth 2, second place worth 1' read as", () => {
        const sentence = evaluation.cases.find(({ id }) => id === "first-only-weighted")
        const accepted = sentence?.accept[0]
        if (accepted?.kind !== "readings") throw new Error("expected a readings case")
        const made = createVotingRule(accepted.readings?.[0])
        if (made.kind !== "valid") throw new Error("expected a valid rule")
        expect(behaviorKey(made.rule)).toBe(behaviorKey(handBuiltRule()))
    })

    it("names no method on the way to the reveal", () => {
        if (outcome.kind !== "broken") throw new Error("expected a counterexample")
        const shown = JSON.stringify([
            outcome.technique.name,
            outcome.technique.by,
            cruxFor(outcome.evidence)
        ])
        expect(shown).not.toMatch(methodNames)
    })
})
