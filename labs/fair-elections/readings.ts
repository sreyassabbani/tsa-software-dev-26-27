/** Readings of a description that behave the same are one reading. */
import { describeVotingRule } from "./describe"
import { behaviorElections, type NamedElection } from "./elections"
import { evaluateRule } from "./evaluate"
import type { VotingRule } from "./rule"

export type VotingReading = {
    readonly rule: VotingRule
    readonly description: readonly string[]
}

/** The winner in every comparison election, as one comparable string. */
export function behaviorKey(rule: VotingRule): string {
    return JSON.stringify(
        behaviorElections.map(({ election }) => evaluateRule(election, rule).winner)
    )
}

/** The distinct readings, in the order first given. */
export function mergeVotingReadings(rules: readonly VotingRule[]): readonly VotingReading[] {
    const seen = new Map<string, VotingReading>()
    for (const rule of rules) {
        const key = behaviorKey(rule)
        if (!seen.has(key)) seen.set(key, { rule, description: describeVotingRule(rule) })
    }
    return [...seen.values()]
}

/** The first comparison election where two rules disagree: the evidence that they differ. */
export function whereTheySplit(a: VotingRule, b: VotingRule): NamedElection | undefined {
    return behaviorElections.find(
        ({ election }) => evaluateRule(election, a).winner !== evaluateRule(election, b).winner
    )
}
