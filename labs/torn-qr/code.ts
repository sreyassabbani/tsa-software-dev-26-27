/**
 * Pure binary error-correction engine over 4-bit data blocks (16 possible nibbles).
 * Every scheme maps a 4-bit message to a fixed-length codeword and decodes by
 * nearest valid codeword (minimum Hamming distance).
 */

export type Bit = 0 | 1
export type Word4 = readonly [Bit, Bit, Bit, Bit]

export type CodeStep =
    | { readonly kind: "repeat"; readonly times: number }
    | { readonly kind: "check-bit"; readonly covers: readonly number[] }
    | { readonly kind: "grid-parity" }

export const ALL_WORDS: readonly Word4[] = Array.from({ length: 16 }, (_, n) => [
    ((n >> 3) & 1) as Bit,
    ((n >> 2) & 1) as Bit,
    ((n >> 1) & 1) as Bit,
    (n & 1) as Bit
])

export function formatBits(bits: readonly Bit[]): string {
    return bits.join("")
}

export function flipBits(bits: readonly Bit[], indices: readonly number[]): readonly Bit[] {
    const flipped = new Set(indices)
    return bits.map((bit, index) => (flipped.has(index) ? ((1 - bit) as Bit) : bit))
}

export function hammingDistance(a: readonly Bit[], b: readonly Bit[]): number {
    let diff = 0
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) diff++
    }
    return diff
}

/** Applies a learner's steps to encode one 4-bit word. */
export function encodeWord(word: Word4, steps: readonly CodeStep[]): readonly Bit[] {
    let bits: Bit[] = [...word]
    for (const step of steps) {
        if (step.kind === "repeat") {
            const repeated: Bit[] = []
            for (const bit of bits) {
                for (let k = 0; k < step.times; k++) repeated.push(bit)
            }
            bits = repeated
        } else if (step.kind === "check-bit") {
            let parity = 0
            for (const index of step.covers) {
                if (index >= 0 && index < word.length) {
                    parity ^= word[index] as Bit
                }
            }
            bits = [...bits, parity as Bit]
        } else {
            // 2×2 layout: row 0 = [0, 1], row 1 = [2, 3], col 0 = [0, 2], col 1 = [1, 3].
            const r0 = (word[0] ^ word[1]) as Bit
            const r1 = (word[2] ^ word[3]) as Bit
            const c0 = (word[0] ^ word[2]) as Bit
            const c1 = (word[1] ^ word[3]) as Bit
            bits = [...bits, r0, r1, c0, c1]
        }
    }
    return bits
}

export type CodeEntry = {
    readonly word: Word4
    readonly codeword: readonly Bit[]
}

export function buildCodebook(steps: readonly CodeStep[]): readonly CodeEntry[] {
    return ALL_WORDS.map((word) => ({ word, codeword: encodeWord(word, steps) }))
}

/** Smallest Hamming distance between any two distinct valid codewords. */
export function minimumDistance(codebook: readonly CodeEntry[]): number {
    let best = Number.POSITIVE_INFINITY
    for (let i = 0; i < codebook.length; i++) {
        const a = codebook[i] as CodeEntry
        for (let j = i + 1; j < codebook.length; j++) {
            const b = codebook[j] as CodeEntry
            const dist = hammingDistance(a.codeword, b.codeword)
            if (dist < best) best = dist
        }
    }
    return best
}

export type DecodeResult =
    | {
          readonly kind: "decoded"
          readonly word: Word4
          readonly distance: number
      }
    | {
          readonly kind: "ambiguous"
          readonly distance: number
          readonly candidates: readonly Word4[]
      }

/** Maximum-likelihood (nearest-neighbor) decoder over the full codebook. */
export function decodeWord(received: readonly Bit[], codebook: readonly CodeEntry[]): DecodeResult {
    if (codebook.length === 0) {
        throw new RangeError("decodeWord needs a non-empty codebook")
    }
    const expected = (codebook[0] as CodeEntry).codeword.length
    if (received.length !== expected) {
        throw new RangeError(`received word has ${received.length} bits, expected ${expected}`)
    }
    let bestDist = Number.POSITIVE_INFINITY
    let matches: Word4[] = []
    for (const entry of codebook) {
        const dist = hammingDistance(received, entry.codeword)
        if (dist < bestDist) {
            bestDist = dist
            matches = [entry.word]
        } else if (dist === bestDist) {
            matches.push(entry.word)
        }
    }
    if (matches.length === 1) {
        return { kind: "decoded", word: matches[0] as Word4, distance: bestDist }
    }
    return { kind: "ambiguous", distance: bestDist, candidates: matches }
}
