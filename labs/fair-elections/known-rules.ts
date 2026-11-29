/**
 * Historical counting rules written in the grammar. They are what recognition and
 * tests compare against, and what the app may show only after the reveal.
 */
import type { Count, TieBreak, VotingRule } from "./rule"
import { createVotingRule } from "./rule-create"

export function knownRule(count: Count, tieBreak: TieBreak = "alphabetical"): VotingRule {
    const made = createVotingRule({ count, tieBreak })
    if (made.kind !== "valid") throw new RangeError(made.reason)
    return made.rule
}

export const knownRules = {
    plurality: knownRule({ kind: "points", points: [1] }),
    borda: knownRule({ kind: "points", points: [2, 1, 0] }),
    approval: knownRule({ kind: "points", points: [1, 1] }),
    irv: knownRule({ kind: "rounds", remove: { kind: "fewest-first" }, until: "majority" }),
    coombs: knownRule({ kind: "rounds", remove: { kind: "most-last" }, until: "majority" }),
    condorcet: knownRule({ kind: "one-on-one-wins" })
} as const
