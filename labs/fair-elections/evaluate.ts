/** The interpreter: runs any rule in the grammar and keeps each count it made. */
import {
    condorcetWinner,
    type Election,
    firstChoices,
    lastPlaces,
    matchupWins,
    pairwiseMatrix,
    pointTotals,
    type Scores,
    withoutCandidate
} from "./ballots"
import type { DirectCount, Removal, VotingRule } from "./rule"
import { tieOrder } from "./tie-break"

export type Measure = "points" | "first-choices" | "last-places" | "wins"

export type Score = { readonly candidate: string; readonly score: number }

export type Round = {
    readonly measure: Measure
    /** Best placed first. */
    readonly scores: readonly Score[]
    readonly removed?: string
}

export type Evaluation = {
    readonly winner: string
    readonly rounds: readonly Round[]
}

type Context = { readonly election: Election; readonly rule: VotingRule }

function ranked(context: Context, current: Election, measure: Measure, scores: Scores) {
    const order = tieOrder(context.rule.tieBreak, current, context.election.candidates)
    // Fewer last places is better; every other count is better when larger.
    const direction = measure === "last-places" ? 1 : -1
    return order
        .map((candidate) => ({ candidate, score: scores.get(candidate) ?? 0 }))
        .sort((a, b) => direction * (a.score - b.score))
}

/** One count over the candidates still in, and who it puts in front. */
function single(context: Context, current: Election, measure: Measure, scores: Scores) {
    const table = ranked(context, current, measure, scores)
    return { winner: (table[0] as Score).candidate, rounds: [{ measure, scores: table }] }
}

/** The count that chooses who leaves. The last candidate in the returned table goes. */
function removalRound(context: Context, current: Election, remove: Removal): Round {
    if (remove.kind === "loses-one-on-one") {
        const scores = ranked(context, current, "first-choices", firstChoices(current))
        const [a, b] = scores.slice(-2).map((entry) => entry.candidate) as [string, string]
        const matrix = pairwiseMatrix(current)
        // `a` is the more favored of the two, so it stays when the matchup is even.
        const loses = (matrix.get(b)?.get(a) ?? 0) > (matrix.get(a)?.get(b) ?? 0) ? a : b
        return { measure: "first-choices", scores, removed: loses }
    }
    const [measure, counted]: [Measure, Scores] =
        remove.kind === "most-last"
            ? ["last-places", lastPlaces(current)]
            : remove.kind === "fewest-first"
              ? ["first-choices", firstChoices(current)]
              : ["points", pointTotals(current, remove.points)]
    const scores = ranked(context, current, measure, counted)
    return { measure, scores, removed: scores.at(-1)?.candidate }
}

function majorityHolder(current: Election): string | undefined {
    const firsts = [...firstChoices(current)]
    const total = firsts.reduce((sum, [, votes]) => sum + votes, 0)
    return firsts.find(([, votes]) => votes * 2 > total)?.[0]
}

function direct(context: Context, count: DirectCount): Evaluation {
    const { election } = context
    if (count.kind === "points") {
        return single(context, election, "points", pointTotals(election, count.points))
    }
    if (count.kind === "fewest-last") {
        return single(context, election, "last-places", lastPlaces(election))
    }
    if (count.kind === "one-on-one-wins") {
        return single(context, election, "wins", matchupWins(election))
    }
    const rounds: Round[] = []
    let current = election
    while (current.candidates.length > 1) {
        const leader = count.until === "majority" ? majorityHolder(current) : undefined
        if (leader !== undefined) {
            const scores = ranked(context, current, "first-choices", firstChoices(current))
            return { winner: leader, rounds: [...rounds, { measure: "first-choices", scores }] }
        }
        const round = removalRound(context, current, count.remove)
        rounds.push(round)
        current = withoutCandidate(current, round.removed as string)
    }
    return { winner: current.candidates[0] as string, rounds }
}

export function evaluateRule(election: Election, rule: VotingRule): Evaluation {
    if (election.candidates.length === 0) {
        throw new RangeError("an election needs at least one candidate")
    }
    const context = { election, rule }
    if (rule.count.kind !== "beats-everyone") return direct(context, rule.count)
    const winner = condorcetWinner(election)
    const wins = single(context, election, "wins", matchupWins(election))
    if (winner !== undefined) return { winner, rounds: wins.rounds }
    const fallback = direct(context, rule.count.otherwise)
    return { winner: fallback.winner, rounds: [...wins.rounds, ...fallback.rounds] }
}
