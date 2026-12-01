/** Plain sentences for a rule, written from the rule itself and naming no method. */
import type { Election } from "./ballots"
import type { Count, Removal, TieBreak, VotingRule } from "./rule"

export function placeName(index: number): string {
    return ["1st", "2nd", "3rd"][index] ?? `${index + 1}th`
}

const amount = (value: number) => `${value} ${value === 1 ? "point" : "points"}`

const list = (parts: readonly string[]) =>
    parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`

export type StepAction = "points" | "cross-out" | "compare" | "tie" | "count"
type VotingStep = { readonly action: StepAction; readonly text: string }
const step = (action: StepAction, text: string): VotingStep => ({ action, text })

function pointLines(points: readonly number[]): VotingStep[] {
    const places = points.map((value, i) => {
        const choice = i === 0 ? "favorite" : i === 1 ? "next choice" : `${placeName(i)} choice`
        return `their ${choice} ${amount(value)}`
    })
    return [
        step("points", `For each voter, give ${list(places)}.`),
        step("points", "Any other place gets no points.")
    ]
}

const lastNote = "If a voter skips a place, count it as a last choice."

export const hasPartialBallots = (election: Election) =>
    election.groups.some(({ ranking }) =>
        election.candidates.some((candidate) => !ranking.includes(candidate))
    )

function removalLines(remove: Removal, notes: readonly VotingStep[]): VotingStep[] {
    if (remove.kind === "fewest-first") {
        return [step("cross-out", "Cross out the place the fewest voters put first.")]
    }
    if (remove.kind === "most-last") {
        return [
            step(
                "cross-out",
                "Cross out the place the most voters put last. Count again using the places left."
            ),
            ...notes
        ]
    }
    if (remove.kind === "fewest-points") {
        return [
            ...pointLines(remove.points),
            step("cross-out", "Cross out the place with the fewest points.")
        ]
    }
    return [
        step("count", "Find the two places with the fewest first choices."),
        step("compare", "Cross out the one fewer voters prefer.")
    ]
}

const matchups = step(
    "compare",
    "Compare two places at a time. The one more voters put higher wins that comparison."
)

function countLines(count: Count, notes: readonly VotingStep[]): VotingStep[] {
    if (count.kind === "points") {
        return [
            ...pointLines(count.points),
            step("count", "Add up each place’s points. The place with the most wins.")
        ]
    }
    if (count.kind === "fewest-last") {
        return [
            step("count", "Pick the place the fewest voters put at the bottom of their lists."),
            ...notes
        ]
    }
    if (count.kind === "one-on-one-wins") {
        return [
            matchups,
            step(
                "compare",
                "The place that wins the most comparisons wins. A tie counts as half a win."
            )
        ]
    }
    if (count.kind === "rounds") {
        return [
            ...removalLines(count.remove, notes),
            step("cross-out", "Move the choices below the crossed-out place up on each list."),
            step(
                "count",
                count.until === "majority"
                    ? "Stop when one place gets more than half of the remaining first choices."
                    : "Stop when only one place is left."
            )
        ]
    }
    return [
        matchups,
        step("compare", "A place wins if it beats every other place."),
        step("compare", "If nobody does:"),
        ...countLines(count.otherwise, notes)
    ]
}

const tieLines: Record<TieBreak, string> = {
    alphabetical: "If places tie, put the one that comes first in the alphabet ahead.",
    "fewest-last":
        "If places tie, put the one fewer voters rank last ahead. If they still tie, go alphabetically.",
    "next-choices":
        "If places tie, put the one more friends ranked second ahead. If still tied, compare third choices, then go alphabetically.",
    draw: "If places tie, draw once to put one ahead. Replaying these votes keeps the same draw."
}

export function describeVotingSteps(rule: VotingRule, election?: Election): readonly VotingStep[] {
    const notes = !election || hasPartialBallots(election) ? [step("count", lastNote)] : []
    return [...countLines(rule.count, notes), step("tie", tieLines[rule.tieBreak])]
}

export function describeVotingRule(rule: VotingRule, election?: Election): readonly string[] {
    return describeVotingSteps(rule, election).map(({ text }) => text)
}
