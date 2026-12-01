import type { BallotGroup, Election } from "./ballots"
import { evaluateRule } from "./evaluate"
import type { VotingRule } from "./rule"

export type BallotSwap = {
    readonly index: number
    readonly ranking: readonly string[]
}

export type BallotFlip = {
    readonly against: string
    readonly swaps: readonly BallotSwap[]
    readonly winner: string
}

export function applyBallotSwaps(election: Election, swaps: readonly BallotSwap[]): Election {
    const changes = new Map(swaps.map(({ index, ranking }) => [index, ranking]))
    return {
        ...election,
        groups: election.groups.map((group, index) => {
            const ranking = changes.get(index)
            return ranking ? { ...group, ranking } : group
        })
    }
}

/** Each edit exchanges two names, including an unlisted name for a listed one. */
function exchanges(election: Election, winner: string, against: string): BallotSwap[] {
    return election.groups.flatMap(({ ranking }, index) => {
        if (!ranking.includes(winner) && !ranking.includes(against)) return []
        return [
            {
                index,
                ranking: ranking.map((name) =>
                    name === winner ? against : name === against ? winner : name
                )
            }
        ]
    })
}

function* subsets(
    choices: readonly BallotSwap[],
    size: number,
    start = 0
): Generator<readonly BallotSwap[]> {
    if (size === 0) {
        yield []
        return
    }
    for (let index = start; index <= choices.length - size; index++) {
        const choice = choices[index] as BallotSwap
        for (const tail of subsets(choices, size - 1, index + 1)) yield [choice, ...tail]
    }
}

const isLast = (election: Election, group: BallotGroup, candidate: string) =>
    group.ranking.length < election.candidates.length
        ? !group.ranking.includes(candidate)
        : group.ranking.at(-1) === candidate

function scoreOf(
    election: Election,
    rule: VotingRule,
    group: BallotGroup,
    candidate: string
): number {
    if (rule.count.kind === "points") {
        return rule.count.points[group.ranking.indexOf(candidate)] ?? 0
    }
    return isLast(election, group, candidate) ? -1 : 0
}

/**
 * For direct counts each ballot changes a contender's lead over the winner
 * independently. Trying the largest gains first gives the best possible lead
 * for any given number of swaps. Last places can break an equal gain.
 */
function bestDirectSwaps(
    election: Election,
    rule: VotingRule,
    winner: string,
    options: readonly BallotSwap[],
    limit: number
): readonly BallotSwap[] | undefined {
    const tieWeight = election.groups.length + 1
    const merit = (group: BallotGroup, candidate: string) =>
        Math.round(scoreOf(election, rule, group, candidate) * 1e6) * tieWeight -
        (rule.tieBreak === "fewest-last" && isLast(election, group, candidate) ? 1 : 0)
    let best: readonly BallotSwap[] | undefined
    for (const rival of election.candidates) {
        if (rival === winner) continue
        const margin = (group: BallotGroup) => merit(group, rival) - merit(group, winner)
        const initial = election.groups.reduce((sum, group) => sum + margin(group), 0)
        const gains = options
            .map((swap) => ({
                swap,
                gain:
                    margin({ count: 1, ranking: swap.ranking }) -
                    margin(election.groups[swap.index] as BallotGroup)
            }))
            .filter(({ gain }) => gain > 0)
            .sort((a, b) => b.gain - a.gain)
        let total = initial
        for (const [index, { gain }] of gains.entries()) {
            if (index >= (best?.length ?? limit)) break
            total += gain
            if (total < 0) continue
            const swaps = gains.slice(0, index + 1).map(({ swap }) => swap)
            if (evaluateRule(applyBallotSwaps(election, swaps), rule).winner !== winner) {
                best = swaps
                break
            }
        }
    }
    return best
}

function additive(rule: VotingRule): boolean {
    // The shortcut only ranks swaps by the main count and last choices.
    if (rule.tieBreak === "next-choices") return false
    if (rule.count.kind === "fewest-last") return true
    if (rule.count.kind !== "points") return false
    // A half-millionth can round differently depending on the running total.
    return rule.count.points.every((points) => Math.abs(((points * 1e6) % 1) - 0.5) > 0.001)
}

/** Fewest writers who can flip the result by swapping the winner with the same rival. */
export function smallestBallotFlip(
    election: Election,
    rule: VotingRule,
    maxWriters = Infinity
): BallotFlip | undefined {
    if (election.groups.some(({ count }) => count !== 1)) {
        throw new RangeError("expected one ranked ballot per writer")
    }
    const { count } = rule
    if (
        (rule.tieBreak === "alphabetical" || rule.tieBreak === "draw") &&
        count.kind === "rounds" &&
        count.until === "one-left" &&
        count.remove.kind === "fewest-points"
    ) {
        const longest = Math.max(0, ...election.groups.map(({ ranking }) => ranking.length))
        if (count.remove.points.slice(0, longest).every((points) => points < 0.0000005)) {
            return
        }
    }
    const { winner } = evaluateRule(election, rule)
    const options = election.candidates
        .filter((name) => name !== winner)
        .map((against) => ({ against, swaps: exchanges(election, winner, against) }))
    if (additive(rule)) {
        let best: BallotFlip | undefined
        for (const { against, swaps } of options) {
            const changed = bestDirectSwaps(
                election,
                rule,
                winner,
                swaps,
                Math.min((best?.swaps.length ?? Infinity) - 1, maxWriters)
            )
            if (changed) {
                best = {
                    against,
                    swaps: changed,
                    winner: evaluateRule(applyBallotSwaps(election, changed), rule).winner
                }
                if (changed.length === 1) break
            }
        }
        return best
    }

    const maxSwaps = Math.max(0, ...options.map(({ swaps }) => swaps.length))
    for (let size = 1; size <= Math.min(maxSwaps, maxWriters); size++) {
        for (const { against, swaps } of options) {
            for (const changed of subsets(swaps, size)) {
                const next = evaluateRule(applyBallotSwaps(election, changed), rule).winner
                if (next !== winner) return { against, swaps: changed, winner: next }
            }
        }
    }
}
