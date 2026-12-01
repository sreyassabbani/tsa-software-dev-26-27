/** Two wrapping stretches of the same length whose clap counts differ by more than one. */
export type UnevenWindows = {
    readonly length: number
    readonly first: { readonly start: number; readonly count: number }
    readonly second: { readonly start: number; readonly count: number }
}

/** Compare every pair, including stretches that cross the end of the loop. */
export function findUnevenWindows(pattern: readonly boolean[]): UnevenWindows | undefined {
    const size = pattern.length
    for (let length = 1; length < size; length++) {
        const counts = pattern.map((_, start) => {
            let count = 0
            for (let offset = 0; offset < length; offset++) {
                if (pattern[(start + offset) % size]) count++
            }
            return count
        })
        for (let first = 0; first < size; first++) {
            for (let second = first + 1; second < size; second++) {
                if (Math.abs(counts[first] - counts[second]) > 1) {
                    return {
                        length,
                        first: { start: first, count: counts[first] },
                        second: { start: second, count: counts[second] }
                    }
                }
            }
        }
    }
    return undefined
}
