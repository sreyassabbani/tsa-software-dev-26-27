/** Plain sentences for a rule, written from the rule itself and naming no method. */
import type { Election } from "./ballots"
import type { Count, Removal, TieBreak, VotingRule } from "./rule"

export function placeName(index: number): string {
    return ["1st", "2nd", "3rd"][index] ?? `${index + 1}th`
}

const amount = (value: number) => `${value} ${value === 1 ? "point" : "points"}`

const list = (parts: readonly string[]) =>
    parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`

function pointLines(points: readonly number[]): string[] {
    const places = points.map((value, i) =>
        i === 0
            ? `the ${placeName(i)} choice gets ${amount(value)}`
            : `the ${placeName(i)} gets ${value}`
    )
    return [`On each ballot, ${list(places)}.`, "Any other place gets nothing."]
}

const lastNote = "A ballot that leaves places off puts each of them last."

export const hasPartialBallots = (election: Election) =>
    election.groups.some(({ ranking }) =>
        election.candidates.some((candidate) => !ranking.includes(candidate))
    )

function removalLines(remove: Removal, notes: readonly string[]): string[] {
    if (remove.kind === "fewest-first") {
        return ["Each round, remove the place that is 1st on the fewest ballots."]
    }
    if (remove.kind === "most-last") {
        return ["Each round, remove the place that is last on the most ballots.", ...notes]
    }
    if (remove.kind === "fewest-points") {
        return [
            ...pointLines(remove.points),
            "Each round, remove the place with the fewest points."
        ]
    }
    return [
        "Each round, take the two places who are 1st on the fewest ballots.",
        "Compare those two one-on-one and remove the loser."
    ]
}

const matchups =
    "Compare every two places one-on-one: whoever more ballots rank higher wins that matchup."

function countLines(count: Count, notes: readonly string[]): string[] {
    if (count.kind === "points") {
        return [...pointLines(count.points), "Add up all the ballots. The most points wins."]
    }
    if (count.kind === "fewest-last") {
        return ["Count how many ballots put each place last. The fewest wins.", ...notes]
    }
    if (count.kind === "one-on-one-wins") {
        return [
            matchups,
            "Whoever wins the most matchups wins. An even matchup counts as half a win."
        ]
    }
    if (count.kind === "rounds") {
        return [
            ...removalLines(count.remove, notes),
            "After a removal, each ballot closes the gap: its next choice moves up.",
            count.until === "majority"
                ? "Stop when one place is 1st on more than half of the ballots still in use."
                : "Stop when only one place is left."
        ]
    }
    return [
        matchups,
        "A place that wins all of its matchups wins.",
        "If nobody does:",
        ...countLines(count.otherwise, notes)
    ]
}

const tieLines: Record<TieBreak, string> = {
    alphabetical: "When places come out even, the name earlier in the alphabet is placed ahead.",
    "fewest-last":
        "When places come out even, the one last on fewer ballots is placed ahead, then the name earlier in the alphabet.",
    draw: "When places come out even, a random draw places one ahead. The app repeats the same draw every time."
}

export function describeVotingRule(rule: VotingRule, election?: Election): readonly string[] {
    const notes = !election || hasPartialBallots(election) ? [lastNote] : []
    return [...countLines(rule.count, notes), tieLines[rule.tieBreak]]
}
