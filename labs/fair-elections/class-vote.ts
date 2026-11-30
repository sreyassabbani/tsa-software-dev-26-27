import type { BallotGroup, Election } from "./ballots"
import { evaluateRule } from "./evaluate"
import { knownRules } from "./known-rules"
import type { VotingRule } from "./rule"

export type ClassRuleOutcome = {
    readonly id: string
    readonly label: string
    readonly winner: string
}

const classRules: readonly { id: string; label: string; rule: VotingRule }[] = [
    { id: "plurality", label: "Count 1st places only", rule: knownRules.plurality },
    { id: "borda", label: "Points (2 for 1st, 1 for 2nd)", rule: knownRules.borda },
    { id: "irv", label: "Drop fewest 1st places in rounds", rule: knownRules.irv },
    { id: "coombs", label: "Drop most last places in rounds", rule: knownRules.coombs },
    { id: "condorcet", label: "Most one-on-one wins", rule: knownRules.condorcet }
]

/** Sample class vote where rules disagree so a teacher can test live ballots right away. */
export const sampleClassElection: Election = {
    candidates: ["Museum", "Park", "Science center"],
    groups: [
        { ranking: ["Museum", "Park", "Science center"], count: 7 },
        { ranking: ["Science center", "Park", "Museum"], count: 6 },
        { ranking: ["Park", "Science center", "Museum"], count: 5 }
    ]
}

export function runClassVote(candidates: readonly string[], groups: readonly BallotGroup[]) {
    const valid = groups.filter((group) => group.count > 0 && group.ranking.length > 0)
    const election: Election = { candidates, groups: valid }
    const totalBallots = valid.reduce((sum, group) => sum + group.count, 0)
    const outcomes: readonly ClassRuleOutcome[] =
        totalBallots === 0
            ? []
            : classRules.map(({ id, label, rule }) => ({
                  id,
                  label,
                  winner: evaluateRule(election, rule).winner
              }))
    const winners = new Set(outcomes.map(({ winner }) => winner))
    return {
        totalBallots,
        outcomes,
        rulesSplit: winners.size > 1
    } as const
}
