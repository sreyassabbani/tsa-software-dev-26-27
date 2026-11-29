/** Rules and ballots shared by the tests. */
import { behaviorElections } from "./elections"
import { knownRule, knownRules } from "./known-rules"
import { type Count, tieBreaks, type VotingRule } from "./rule"

export const allElections = behaviorElections.map(({ election }) => election)

export const withEveryTieBreak = (rule: VotingRule) =>
    tieBreaks.map((tieBreak) => knownRule(rule.count, tieBreak))

export const unlisted: Readonly<Record<string, Count>> = {
    "fewest last places": { kind: "fewest-last" },
    "beats everyone, else points": {
        kind: "beats-everyone",
        otherwise: knownRules.borda.count as Exclude<Count, { kind: "beats-everyone" }>
    },
    "rounds by points": {
        kind: "rounds",
        remove: { kind: "fewest-points", points: [2, 1, 0] },
        until: "one-left"
    },
    "rounds by matchup": {
        kind: "rounds",
        remove: { kind: "loses-one-on-one" },
        until: "one-left"
    }
}
