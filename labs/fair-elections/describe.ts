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
    const places = points.map((value, i) => {
        const choice = i === 0 ? "favorite" : i === 1 ? "next choice" : `${placeName(i)} choice`
        return `their ${choice} ${amount(value)}`
    })
    return [`For each voter, give ${list(places)}.`, "Any other place gets no points."]
}

const lastNote = "If a voter skips a place, count it as a last choice."

export const hasPartialBallots = (election: Election) =>
    election.groups.some(({ ranking }) =>
        election.candidates.some((candidate) => !ranking.includes(candidate))
    )

function removalLines(remove: Removal, notes: readonly string[]): string[] {
    if (remove.kind === "fewest-first") {
        return ["Cross out the place the fewest voters put first."]
    }
    if (remove.kind === "most-last") {
        return [
            "Cross out the place the most voters put last. Count again using the places left.",
            ...notes
        ]
    }
    if (remove.kind === "fewest-points") {
        return [...pointLines(remove.points), "Cross out the place with the fewest points."]
    }
    return [
        "Find the two places with the fewest first choices.",
        "Cross out the one fewer voters prefer."
    ]
}

const matchups =
    "Compare two places at a time. The one more voters put higher wins that comparison."

function countLines(count: Count, notes: readonly string[]): string[] {
    if (count.kind === "points") {
        return [
            ...pointLines(count.points),
            "Add up each place’s points. The place with the most wins."
        ]
    }
    if (count.kind === "fewest-last") {
        return ["Pick the place the fewest voters put at the bottom of their lists.", ...notes]
    }
    if (count.kind === "one-on-one-wins") {
        return [
            matchups,
            "The place that wins the most comparisons wins. A tie counts as half a win."
        ]
    }
    if (count.kind === "rounds") {
        return [
            ...removalLines(count.remove, notes),
            "Move the choices below the crossed-out place up on each list.",
            count.until === "majority"
                ? "Stop when one place gets more than half of the remaining first choices."
                : "Stop when only one place is left."
        ]
    }
    return [
        matchups,
        "A place wins if it beats every other place.",
        "If nobody does:",
        ...countLines(count.otherwise, notes)
    ]
}

const tieLines: Record<TieBreak, string> = {
    alphabetical: "If places tie, put the one that comes first in the alphabet ahead.",
    "fewest-last":
        "If places tie, put the one fewer voters rank last ahead. If they still tie, go alphabetically.",
    draw: "If places tie, draw once to put one ahead. Replaying these votes keeps the same draw."
}

export function describeVotingRule(rule: VotingRule, election?: Election): readonly string[] {
    const notes = !election || hasPartialBallots(election) ? [lastNote] : []
    return [...countLines(rule.count, notes), tieLines[rule.tieBreak]]
}
