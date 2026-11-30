import type { BallotCard } from "@/components/stage/ballot-cards"
import type { Election, VotingRule } from "@/labs/fair-elections"
import { dinner, friends } from "@/labs/fair-elections/dinner"
import type { Count, TieBreak } from "@/labs/fair-elections/rule"
import { electionCards } from "./count-frames"

function countName(count: Count): string {
    if (count.kind === "fewest-last") return "Count last choices once"
    if (count.kind === "points") return `Give ${count.points.join(" / ")} points by choice`
    if (count.kind === "one-on-one-wins") return "Count comparisons won"
    if (count.kind === "beats-everyone")
        return `Beat every other place or ${countName(count.otherwise).toLowerCase()}`
    const remove =
        count.remove.kind === "most-last"
            ? "Cross off the most last choices"
            : count.remove.kind === "fewest-first"
              ? "Cross off the fewest first choices"
              : count.remove.kind === "fewest-points"
                ? `Cross off the fewest points (${count.remove.points.join(" / ")})`
                : "Cross off the less preferred of the bottom two"
    return count.until === "one-left" ? remove : `${remove} until a majority`
}

const tieNames: Record<TieBreak, string> = {
    alphabetical: "alphabetical if tied",
    "fewest-last": "fewer last choices if tied",
    draw: "draw if tied"
}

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
