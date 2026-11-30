import { describe, expect, it } from "bun:test"
import { BEAT_BUDGET_MS, type StandardVisual, type Timeline } from "../../engine/timeline"
import { arsenal } from "./arsenal"
import { condorcetWinner, withoutCandidate } from "./ballots"
import { cruxFor, open, revealFor } from "./beats"
import { describeVotingRule } from "./describe"
import { detailQuestions } from "./details"
import { draftOptions } from "./draft"
import { evaluateRule } from "./evaluate"
import { families } from "./families"
import { createInvention } from "./index"
import { knownRule, knownRules } from "./known-rules"
import type { VotingRule } from "./rule"
import { unlisted, withEveryTieBreak } from "./rules.fixtures"

/** Names of the learner's possible methods, which only the reveal may use. */
const methodNames =
    /condorcet|borda|plurality|first.past.the.post|instant.runoff|ranked.choice|approval|coombs|\bware\b|head.to.head|\bhare\b/i

/** Every caption and on-screen word of a timeline. */
function beforeReveal(timeline: Timeline<StandardVisual>): string {
    return JSON.stringify(timeline.scenes.map(({ caption, visual }) => [caption, visual]))
}

/** The attack must break the rule, and its evidence must be true. */
function broken(rule: VotingRule, era: number) {
    const outcome = arsenal.attack(createInvention(rule), era)
    if (outcome.kind !== "broken") throw new Error("expected a counterexample")
    const evidence = outcome.evidence
    const winner = evaluateRule(evidence.election, rule).winner
    if (evidence.kind === "condorcet-failure") {
        expect(condorcetWinner(evidence.election)).toBe(evidence.condorcetWinner)
        expect(winner).toBe(evidence.ruleWinner)
        expect(winner).not.toBe(evidence.condorcetWinner)
    } else {
        expect(winner).toBe(evidence.originalWinner)
        expect(evidence.droppedLoser).not.toBe(winner)
        const reduced = withoutCandidate(evidence.election, evidence.droppedLoser)
        expect(evaluateRule(reduced, rule).winner).toBe(evidence.newWinner)
        expect(evidence.newWinner).not.toBe(winner)
    }
    return evidence
}

describe("the adversary", () => {
    it("finds ballots against points and removal rounds in 1785", () => {
        for (const rule of [
            knownRules.plurality,
            knownRules.borda,
            knownRules.approval,
            knownRules.irv,
            knownRules.coombs,
            knownRule(unlisted["fewest last places"] as never)
        ].flatMap(withEveryTieBreak)) {
            expect(broken(rule, 1785).kind).toBe("condorcet-failure")
        }
    })

    it("needs 1951 to break a rule that keeps every one-on-one winner", () => {
        for (const count of [
            knownRules.condorcet.count,
            unlisted["beats everyone, else points"] as never
        ]) {
            const rule = knownRule(count)
            expect(arsenal.attack(createInvention(rule), 1785).kind).toBe("survived")
            expect(broken(rule, 1951).kind).toBe("spoiler")
        }
    })

    it("breaks every rule in the fixtures by 1951", () => {
        for (const count of Object.values(unlisted)) {
            for (const rule of withEveryTieBreak(knownRule(count))) broken(rule, 1951)
        }
    })

    it("names no method before the reveal", () => {
        for (const technique of arsenal.techniques) {
            expect(`${technique.name} ${technique.by}`).not.toMatch(methodNames)
        }
        // Everything the learner can read once a rule is broken, before "Who invented this?".
        for (const rule of [knownRules.plurality, knownRules.borda, knownRules.irv]) {
            const evidence = broken(rule, 1951)
            expect(beforeReveal(cruxFor(evidence))).not.toMatch(methodNames)
        }
        const spoiled = broken(knownRules.condorcet, 1951)
        expect(beforeReveal(cruxFor(spoiled))).not.toMatch(methodNames)
        expect(beforeReveal(open)).not.toMatch(methodNames)
    })

    it("names no method in the words, parts and descriptions a learner reads first", () => {
        const rules = [
            ...Object.values(knownRules),
            ...Object.values(unlisted).map((c) => knownRule(c))
        ]
        const words = [
            ...rules.flatMap(describeVotingRule),
            ...draftOptions.map((option) => option.label),
            ...Object.values(detailQuestions),
            ...families.map(({ id }) => describeVotingRule(knownRules[id]).join(" "))
        ]
        for (const text of words) expect(text).not.toMatch(methodNames)
    })

    it("keeps open, crux and reveal inside their time budgets", () => {
        expect(open.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.open)
        for (const rule of [knownRules.irv, knownRules.condorcet]) {
            expect(cruxFor(broken(rule, 1951)).totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.crux)
        }
        for (const family of families) {
            expect(revealFor(family.id, ["yours"]).totalMs).toBeLessThanOrEqual(
                BEAT_BUDGET_MS.reveal
            )
        }
    })
})
