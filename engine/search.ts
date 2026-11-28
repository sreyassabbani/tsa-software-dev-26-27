/**
 * Two ways the adversary looks for a weakness.
 *
 * - Exhaustive search, smallest case first: the first failure it finds is the
 *   smallest one, which is the one a learner can actually read.
 * - Hill climbing: when there are too many cases to try, keep making small
 *   random changes and keep the ones that score better. This is how a
 *   substitution cipher gets cracked without trying all 26! keys.
 */
import type { Random } from "./random"

/**
 * Every sequence over `alphabet`, shortest first, then in alphabet order.
 * Lengths run from `minLength` to `maxLength` inclusive.
 */
export function* sequencesBySize<T>(
    alphabet: readonly T[],
    maxLength: number,
    minLength = 1
): Generator<T[]> {
    if (alphabet.length === 0) {
        throw new RangeError("the alphabet must not be empty")
    }
    if (!Number.isInteger(minLength) || !Number.isInteger(maxLength) || minLength < 0) {
        throw new RangeError("lengths must be non-negative integers")
    }
    if (minLength > maxLength) {
        throw new RangeError(`minLength ${minLength} is greater than maxLength ${maxLength}`)
    }

    for (let length = minLength; length <= maxLength; length++) {
        // An odometer over alphabet positions; the last position turns fastest.
        const positions = new Array<number>(length).fill(0)
        while (true) {
            yield positions.map((position) => alphabet[position] as T)

            let wheel = length - 1
            while (wheel >= 0 && positions[wheel] === alphabet.length - 1) {
                positions[wheel] = 0
                wheel--
            }
            if (wheel < 0) {
                break
            }
            positions[wheel] = (positions[wheel] as number) + 1
        }
    }
}

export type SearchResult<C> =
    | { readonly kind: "found"; readonly failing: C; readonly checked: number }
    | { readonly kind: "none"; readonly checked: number; readonly exhausted: boolean }

/**
 * The first case that fails. When cases arrive smallest first, it is a smallest
 * failure. `limit` caps the work; `exhausted` says whether every case was tried.
 */
export function firstFailing<C>(
    cases: Iterable<C>,
    fails: (candidate: C) => boolean,
    limit = Number.POSITIVE_INFINITY
): SearchResult<C> {
    if (
        limit !== Number.POSITIVE_INFINITY &&
        (!Number.isFinite(limit) || !Number.isInteger(limit) || limit < 0)
    ) {
        throw new RangeError(`limit must be a non-negative integer, got ${limit}`)
    }
    let checked = 0
    const iterator = cases[Symbol.iterator]()
    while (true) {
        if (checked >= limit) {
            return { kind: "none", checked, exhausted: false }
        }
        const next = iterator.next()
        if (next.done) {
            return { kind: "none", checked, exhausted: true }
        }
        checked++
        if (fails(next.value)) {
            return { kind: "found", failing: next.value, checked }
        }
    }
}

export type HillClimbOptions<S> = {
    readonly random: Random
    /** A fresh starting state, used once per restart. */
    readonly start: (random: Random) => S
    /** A small random change to a state. */
    readonly tweak: (state: S, random: Random) => S
    /** Higher is better. */
    readonly score: (state: S) => number
    /** Independent climbs; the best result wins. At least 1. */
    readonly restarts: number
    /** A climb stops after this many tweaks in a row that don't improve it. At least 1. */
    readonly patience: number
}

export type Climbed<S> = {
    readonly best: S
    readonly score: number
    /** How many states were scored, so the attack can show how hard it worked. */
    readonly evaluations: number
}

export function hillClimb<S>(options: HillClimbOptions<S>): Climbed<S> {
    const { random, start, tweak, score, restarts, patience } = options
    if (!Number.isInteger(restarts) || restarts < 1) {
        throw new RangeError(`restarts must be a positive integer, got ${restarts}`)
    }
    if (!Number.isInteger(patience) || patience < 1) {
        throw new RangeError(`patience must be a positive integer, got ${patience}`)
    }

    let best = start(random)
    let bestScore = score(best)
    let evaluations = 1

    for (let restart = 0; restart < restarts; restart++) {
        let current = restart === 0 ? best : start(random)
        let currentScore = restart === 0 ? bestScore : score(current)
        if (restart > 0) {
            evaluations++
        }

        let stale = 0
        while (stale < patience) {
            const candidate = tweak(current, random)
            const candidateScore = score(candidate)
            evaluations++
            if (candidateScore > currentScore) {
                current = candidate
                currentScore = candidateScore
                stale = 0
            } else {
                stale++
            }
        }

        if (currentScore > bestScore) {
            best = current
            bestScore = currentScore
        }
    }

    return { best, score: bestScore, evaluations }
}
