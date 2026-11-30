import type { BallotCard } from "@/components/stage/ballot-cards"
import type { Election, VotingRule } from "@/labs/fair-elections"
import { electionCards } from "./count-frames"
import { countName, tieNames } from "./script"

export function readingNames([a, b]: readonly [VotingRule, VotingRule]): readonly [string, string] {
    const left = countName(a.count)
    const right = countName(b.count)
    if (left !== right) return [left, right]
    return [`${left}, ${tieNames[a.tieBreak]}`, `${right}, ${tieNames[b.tieBreak]}`]
}

export function comparesLastChoices([a, b]: readonly [VotingRule, VotingRule]) {
    const once = (rule: VotingRule) => rule.count.kind === "fewest-last"
    const repeated = (rule: VotingRule) =>
        rule.count.kind === "rounds" && rule.count.remove.kind === "most-last"
    return (once(a) && repeated(b)) || (once(b) && repeated(a))
}

/** The dinner cards already group friends with the same ranking, so both versions fit side by side. */
export function comparisonCards(election: Election): readonly BallotCard[] {
    return electionCards(election)
}
