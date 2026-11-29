/** Ranked ballots and the three things anyone can count on them. */

export type BallotGroup = {
    /** Candidate names from favorite to least favorite (partial rankings allowed). */
    readonly ranking: readonly string[]
    readonly count: number
}

export type Election = {
    readonly candidates: readonly string[]
    readonly groups: readonly BallotGroup[]
}

export type Scores = ReadonlyMap<string, number>

/** Points for each ballot's places, counted only among this election's candidates. */
export function pointTotals(election: Election, points: readonly number[]): Scores {
    const totals = new Map<string, number>(election.candidates.map((c) => [c, 0]))
    for (const { ranking, count } of election.groups) {
        ranking
            .filter((c) => totals.has(c))
            .forEach((candidate, place) => {
                const value = (totals.get(candidate) ?? 0) + (points[place] ?? 0) * count
                // Fractions of a point must not make two equal totals look different.
                totals.set(candidate, Math.round(value * 1e6) / 1e6)
            })
    }
    return totals
}

export const firstChoices = (election: Election): Scores => pointTotals(election, [1])

/** A ballot that leaves candidates off puts every one of them last. */
export function lastPlaces(election: Election): Scores {
    const totals = new Map<string, number>(election.candidates.map((c) => [c, 0]))
    for (const { ranking, count } of election.groups) {
        const listed = ranking.filter((c) => totals.has(c))
        const unlisted = election.candidates.filter((c) => !listed.includes(c))
        const last = unlisted.length > 0 ? unlisted : listed.slice(-1)
        for (const candidate of last) {
            totals.set(candidate, (totals.get(candidate) ?? 0) + count)
        }
    }
    return totals
}

/** Head-to-head tally: matrix.get(a).get(b) is ballots ranking `a` strictly ahead of `b`. */
export function pairwiseMatrix(election: Election): Map<string, Map<string, number>> {
    const matrix = new Map<string, Map<string, number>>()
    for (const a of election.candidates) {
        const row = new Map<string, number>()
        for (const b of election.candidates) {
            let ahead = 0
            for (const { ranking, count } of election.groups) {
                const posA = ranking.indexOf(a)
                const posB = ranking.indexOf(b)
                if (posA !== -1 && (posB === -1 || posA < posB)) ahead += count
            }
            row.set(b, ahead)
        }
        matrix.set(a, row)
    }
    return matrix
}

/** One-on-one matchups won by each candidate. An even matchup is half a win. */
export function matchupWins(election: Election): Scores {
    const matrix = pairwiseMatrix(election)
    return new Map(
        election.candidates.map((a) => {
            let wins = 0
            for (const b of election.candidates) {
                if (a === b) continue
                const ab = matrix.get(a)?.get(b) ?? 0
                const ba = matrix.get(b)?.get(a) ?? 0
                if (ab > ba) wins += 1
                else if (ab === ba) wins += 0.5
            }
            return [a, wins]
        })
    )
}

/** Candidate who strictly beats every other candidate head-to-head, or undefined if none exists. */
export function condorcetWinner(election: Election): string | undefined {
    const matrix = pairwiseMatrix(election)
    return election.candidates.find((a) =>
        election.candidates.every(
            (b) => a === b || (matrix.get(a)?.get(b) ?? 0) > (matrix.get(b)?.get(a) ?? 0)
        )
    )
}

/** Returns a new election with one candidate removed from every ballot. */
export function withoutCandidate(election: Election, removed: string): Election {
    return {
        candidates: election.candidates.filter((c) => c !== removed),
        groups: election.groups
            .map((g) => ({ ranking: g.ranking.filter((c) => c !== removed), count: g.count }))
            .filter((g) => g.ranking.length > 0)
    }
}
