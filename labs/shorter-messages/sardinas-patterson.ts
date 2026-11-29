/**
 * Sardinas–Patterson unique decodability test and shortest-collision witness finder.
 *
 * A code is uniquely decodable iff no two distinct symbol sequences concatenate
 * to the exact same bitstring. When a code fails, BFS over dangling suffixes
 * guarantees the shortest possible ambiguous bitstring so the learner sees a
 * tiny concrete failure (e.g., "EE" and "I" both encoding to "00").
 */

export type CodeTable = Readonly<Record<string, string>>

export type AmbiguityWitness = {
    readonly bits: string
    readonly firstMessage: string
    readonly secondMessage: string
}

/** True when no codeword is a prefix of any other codeword (an instantaneous code). */
export function isPrefixFree(table: CodeTable): boolean {
    const entries = Object.entries(table)
    for (let i = 0; i < entries.length; i++) {
        const [, a] = entries[i] as [string, string]
        for (let j = i + 1; j < entries.length; j++) {
            const [, b] = entries[j] as [string, string]
            if (a.startsWith(b) || b.startsWith(a)) return false
        }
    }
    return true
}

/**
 * Standard Sardinas–Patterson dangling-suffix fixed-point test.
 * Returns true iff the code is uniquely decodable.
 */
export function isUniquelyDecodable(table: CodeTable): boolean {
    const codewords = Object.values(table)
    if (new Set(codewords).size !== codewords.length) return false

    const cSet = new Set(codewords)
    const seen = new Set<string>()
    let frontier = new Set<string>()

    // S_1: proper suffixes left over when one codeword is a prefix of another.
    for (const a of codewords) {
        for (const b of codewords) {
            if (a !== b && b.startsWith(a)) {
                const suffix = b.slice(a.length)
                if (cSet.has(suffix)) return false
                frontier.add(suffix)
                seen.add(suffix)
            }
        }
    }

    // S_{k+1}: suffixes formed by matching S_k against C in either direction.
    while (frontier.size > 0) {
        const next = new Set<string>()
        for (const s of frontier) {
            for (const c of codewords) {
                if (s === c) return false
                if (s.startsWith(c)) {
                    const rem = s.slice(c.length)
                    if (cSet.has(rem)) return false
                    if (!seen.has(rem)) {
                        seen.add(rem)
                        next.add(rem)
                    }
                } else if (c.startsWith(s)) {
                    const rem = c.slice(s.length)
                    if (cSet.has(rem)) return false
                    if (!seen.has(rem)) {
                        seen.add(rem)
                        next.add(rem)
                    }
                }
            }
        }
        frontier = next
    }
    return true
}

type SearchState = {
    readonly bits: string
    readonly first: string
    readonly second: string
    /** Remaining unmatched suffix belonging to `longer` side. */
    readonly suffix: string
    readonly longer: "first" | "second"
}

/**
 * Finds a shortest bitstring produced by two different messages, or undefined
 * if the code is uniquely decodable.
 */
export function findShortestAmbiguity(table: CodeTable): AmbiguityWitness | undefined {
    const entries = Object.entries(table).sort(([a], [b]) => a.localeCompare(b))

    // Fast path: two symbols share the exact same codeword.
    for (let i = 0; i < entries.length; i++) {
        const [symA, codeA] = entries[i] as [string, string]
        for (let j = i + 1; j < entries.length; j++) {
            const [symB, codeB] = entries[j] as [string, string]
            if (codeA === codeB) {
                return { bits: codeA, firstMessage: symA, secondMessage: symB }
            }
        }
    }

    if (isUniquelyDecodable(table)) return undefined

    // Priority-ordered BFS by total emitted bit length (Dijkstra over suffix states).
    const queue: SearchState[] = []
    const bestForSuffix = new Map<string, number>()

    for (let i = 0; i < entries.length; i++) {
        const [symA, codeA] = entries[i] as [string, string]
        for (let j = i + 1; j < entries.length; j++) {
            const [symB, codeB] = entries[j] as [string, string]
            if (codeB.startsWith(codeA)) {
                queue.push({
                    bits: codeB,
                    first: symA,
                    second: symB,
                    suffix: codeB.slice(codeA.length),
                    longer: "second"
                })
            } else if (codeA.startsWith(codeB)) {
                queue.push({
                    bits: codeA,
                    first: symA,
                    second: symB,
                    suffix: codeA.slice(codeB.length),
                    longer: "first"
                })
            }
        }
    }

    while (queue.length > 0) {
        // Pop shortest total bitstring first so the first completed collision is minimal.
        let minIdx = 0
        for (let i = 1; i < queue.length; i++) {
            if (
                (queue[i] as SearchState).bits.length < (queue[minIdx] as SearchState).bits.length
            ) {
                minIdx = i
            }
        }
        const current = queue.splice(minIdx, 1)[0] as SearchState
        const stateKey = `${current.longer}:${current.suffix}`
        const seenLen = bestForSuffix.get(stateKey)
        if (seenLen !== undefined && seenLen <= current.bits.length) continue
        bestForSuffix.set(stateKey, current.bits.length)

        for (const [sym, code] of entries) {
            const nextFirst = current.longer === "second" ? current.first + sym : current.first
            const nextSecond = current.longer === "first" ? current.second + sym : current.second
            if (code === current.suffix) {
                return {
                    bits: current.bits,
                    firstMessage: nextFirst,
                    secondMessage: nextSecond
                }
            }
            if (current.suffix.startsWith(code)) {
                queue.push({
                    bits: current.bits,
                    first: nextFirst,
                    second: nextSecond,
                    suffix: current.suffix.slice(code.length),
                    longer: current.longer
                })
            } else if (code.startsWith(current.suffix)) {
                const extra = code.slice(current.suffix.length)
                queue.push({
                    bits: current.bits + extra,
                    first: nextFirst,
                    second: nextSecond,
                    suffix: extra,
                    longer: current.longer === "first" ? "second" : "first"
                })
            }
        }
    }
    return undefined
}
