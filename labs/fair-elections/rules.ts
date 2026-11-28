/**
 * Pure ranked-ballot voting rule interpreter and pairwise Condorcet analyzer.
 */

export type BallotGroup = {
    /** Candidate names from favorite to least favorite (partial rankings allowed). */
    readonly ranking: readonly string[]
    readonly count: number
}

export type Election = {
    readonly candidates: readonly string[]
    readonly groups: readonly BallotGroup[]
}

export type VotingRule =
    | { readonly kind: "plurality" }
    | { readonly kind: "borda"; readonly weights: readonly [number, number, number] }
    | { readonly kind: "irv" }
    | { readonly kind: "condorcet" }
    | { readonly kind: "approval"; readonly topK: number }

export type RuleEvaluation = {
    readonly winner: string
    readonly scores: readonly { readonly candidate: string; readonly score: number }[]
}

/** Deterministic tie-break: higher score wins, then alphabetical by candidate name. */
function pickWinner(
    scores: ReadonlyMap<string, number>,
    candidates: readonly string[]
): RuleEvaluation {
    if (candidates.length === 0) {
        throw new RangeError("an election needs at least one candidate")
    }
    const ordered = [...candidates]
        .map((candidate) => ({ candidate, score: scores.get(candidate) ?? 0 }))
        .sort((a, b) =>
            b.score !== a.score
                ? b.score - a.score
                : a.candidate < b.candidate
                  ? -1
                  : a.candidate > b.candidate
                    ? 1
                    : 0
        )
    return { winner: (ordered[0] as { candidate: string }).candidate, scores: ordered }
}

/** Head-to-head tally: matrix.get(a).get(b) is ballots ranking `a` strictly ahead of `b`. */
export function pairwiseMatrix(election: Election): Map<string, Map<string, number>> {
    const matrix = new Map<string, Map<string, number>>()
    for (const a of election.candidates) {
        const row = new Map<string, number>()
        for (const b of election.candidates) row.set(b, 0)
        matrix.set(a, row)
    }
    for (const { ranking, count } of election.groups) {
        const pos = new Map<string, number>()
        for (let idx = 0; idx < ranking.length; idx++) {
            pos.set(ranking[idx] as string, idx)
        }
        for (const a of election.candidates) {
            const posA = pos.get(a)
            for (const b of election.candidates) {
                if (a === b) continue
                const posB = pos.get(b)
                if (posA !== undefined && (posB === undefined || posA < posB)) {
                    const row = matrix.get(a) as Map<string, number>
                    row.set(b, (row.get(b) ?? 0) + count)
                }
            }
        }
    }
    return matrix
}

/** Candidate who strictly beats every other candidate head-to-head, or undefined if none exists. */
export function condorcetWinner(election: Election): string | undefined {
    const matrix = pairwiseMatrix(election)
    for (const a of election.candidates) {
        let beatsAll = true
        for (const b of election.candidates) {
            if (a === b) continue
            const ab = matrix.get(a)?.get(b) ?? 0
            const ba = matrix.get(b)?.get(a) ?? 0
            if (ab <= ba) {
                beatsAll = false
                break
            }
        }
        if (beatsAll) return a
    }
    return undefined
}

export function evaluateRule(election: Election, rule: VotingRule): RuleEvaluation {
    const scores = new Map<string, number>(election.candidates.map((c) => [c, 0]))

    if (rule.kind === "plurality") {
        for (const { ranking, count } of election.groups) {
            const top = ranking[0]
            if (top && scores.has(top)) scores.set(top, (scores.get(top) ?? 0) + count)
        }
        return pickWinner(scores, election.candidates)
    }

    if (rule.kind === "borda") {
        for (const { ranking, count } of election.groups) {
            ranking.forEach((cand, index) => {
                const weight = rule.weights[index] ?? 0
                if (scores.has(cand)) scores.set(cand, (scores.get(cand) ?? 0) + weight * count)
            })
        }
        return pickWinner(scores, election.candidates)
    }

    if (rule.kind === "approval") {
        for (const { ranking, count } of election.groups) {
            for (const cand of ranking.slice(0, rule.topK)) {
                if (scores.has(cand)) scores.set(cand, (scores.get(cand) ?? 0) + count)
            }
        }
        return pickWinner(scores, election.candidates)
    }

    if (rule.kind === "condorcet") {
        const matrix = pairwiseMatrix(election)
        for (const a of election.candidates) {
            let wins = 0
            for (const b of election.candidates) {
                if (a === b) continue
                const ab = matrix.get(a)?.get(b) ?? 0
                const ba = matrix.get(b)?.get(a) ?? 0
                if (ab > ba) wins += 1
                else if (ab === ba) wins += 0.5
            }
            scores.set(a, wins)
        }
        return pickWinner(scores, election.candidates)
    }

    // Instant-runoff voting: drop the candidate with the fewest active 1st-place votes each round.
    let active = [...election.candidates]
    let lastTallies = new Map<string, number>()
    while (active.length > 1) {
        const tallies = new Map<string, number>(active.map((c) => [c, 0]))
        let total = 0
        for (const { ranking, count } of election.groups) {
            const top = ranking.find((c) => tallies.has(c))
            if (top) {
                tallies.set(top, (tallies.get(top) ?? 0) + count)
                total += count
            }
        }
        lastTallies = tallies
        for (const votes of tallies.values()) {
            if (votes * 2 > total) {
                return pickWinner(tallies, election.candidates)
            }
        }
        const sorted = [...tallies.entries()].sort((a, b) =>
            a[1] !== b[1] ? a[1] - b[1] : a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0
        )
        const eliminated = (sorted[0] as [string, number])[0]
        active = active.filter((c) => c !== eliminated)
    }
    return pickWinner(lastTallies, election.candidates)
}

/** Returns a new election with one candidate removed from every ballot. */
export function withoutCandidate(election: Election, removed: string): Election {
    return {
        candidates: election.candidates.filter((c) => c !== removed),
        groups: election.groups
            .map((g) => ({
                ranking: g.ranking.filter((c) => c !== removed),
                count: g.count
            }))
            .filter((g) => g.ranking.length > 0)
    }
}
