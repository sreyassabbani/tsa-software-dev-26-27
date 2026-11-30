import type { BallotCard } from "@/components/stage/ballot-cards"
import type { Election, VotingRule } from "@/labs/fair-elections"
import { dinner, friends } from "@/labs/fair-elections/dinner"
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

/** Put friends with the same ranking on one card so both versions fit side by side. */
export function comparisonCards(election: Election): readonly BallotCard[] {
    if (election !== dinner) return electionCards(election)
    const groups = new Map<string, { names: string[]; choices: readonly string[] }>()
    for (const { name, ranking } of friends) {
        const key = JSON.stringify(ranking)
        const group = groups.get(key)
        if (group) group.names.push(name)
        else groups.set(key, { names: [name], choices: ranking })
    }
    return [...groups.values()].map(({ names, choices }) => ({ label: names.join(", "), choices }))
}
