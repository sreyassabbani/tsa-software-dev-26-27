/**
 * Counting, the oldest attack there is.
 *
 * Al-Kindi's letter counting, ballot tallies and code-length estimates all
 * start from these counts.
 */

/** How many times each item occurs, in the order items were first seen. */
export function countOccurrences<T>(items: Iterable<T>): Map<T, number> {
    const counts = new Map<T, number>()
    for (const item of items) {
        counts.set(item, (counts.get(item) ?? 0) + 1)
    }
    return counts
}

/** The total of all counts. */
export function sumCounts<T>(counts: ReadonlyMap<T, number>): number {
    let total = 0
    for (const count of counts.values()) {
        total += count
    }
    return total
}

export type RankedCount<T> = {
    readonly item: T
    readonly count: number
    /** This item's fraction of the total, from 0 to 1. */
    readonly share: number
}

/** Counts from most to least common. Ties keep first-seen order, so the result is stable. */
export function rankCounts<T>(counts: ReadonlyMap<T, number>): RankedCount<T>[] {
    const total = sumCounts(counts)
    const entries = [...counts.entries()].map(([item, count], order) => ({ item, count, order }))
    entries.sort((a, b) => b.count - a.count || a.order - b.order)
    return entries.map(({ item, count }) => ({
        item,
        count,
        share: total === 0 ? 0 : count / total
    }))
}

/**
 * The index of coincidence: the chance that two items drawn at random, without
 * replacement, are the same. English letters score about 0.066 and uniformly
 * random letters about 0.038. William Friedman (1922) used it to tell a
 * one-alphabet cipher from a many-alphabet one.
 */
export function indexOfCoincidence<T>(counts: ReadonlyMap<T, number>): number {
    const total = sumCounts(counts)
    if (total < 2) {
        return 0
    }
    let matchingPairs = 0
    for (const count of counts.values()) {
        matchingPairs += count * (count - 1)
    }
    return matchingPairs / (total * (total - 1))
}
