/**
 * Seeded pseudo-random numbers (the mulberry32 generator).
 *
 * Every attack and every generated case has to be reproducible. The same seed
 * gives the same sequence on every device, so a failure a learner saw can be
 * replayed exactly, and tests can assert on it.
 */
export type Random = {
    /** A float in [0, 1). */
    next(): number
    /** An integer in [0, bound). */
    int(bound: number): number
    /** One element of a non-empty list. */
    pick<T>(items: readonly T[]): T
    /** A shuffled copy (Fisher–Yates). The input is left unchanged. */
    shuffle<T>(items: readonly T[]): T[]
}

export function createRandom(seed: number): Random {
    if (!Number.isFinite(seed)) {
        throw new RangeError(`seed must be a finite number, got ${seed}`)
    }
    let state = seed >>> 0

    const next = (): number => {
        state = (state + 0x6d2b79f5) >>> 0
        let t = state
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }

    const int = (bound: number): number => {
        if (!Number.isInteger(bound) || bound <= 0) {
            throw new RangeError(`bound must be a positive integer, got ${bound}`)
        }
        return Math.floor(next() * bound)
    }

    return {
        next,
        int,
        pick<T>(items: readonly T[]): T {
            if (items.length === 0) {
                throw new RangeError("cannot pick from an empty list")
            }
            // int() keeps the index inside the list, so the element exists.
            return items[int(items.length)] as T
        },
        shuffle<T>(items: readonly T[]): T[] {
            const copy = [...items]
            for (let i = copy.length - 1; i > 0; i--) {
                const j = int(i + 1)
                const held = copy[i] as T
                copy[i] = copy[j] as T
                copy[j] = held
            }
            return copy
        }
    }
}
