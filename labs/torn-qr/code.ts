/**
 * Pure binary error-correction engine over 4-bit data blocks (16 possible nibbles).
 * Every scheme maps a 4-bit message to a fixed-length codeword and decodes by
 * nearest valid codeword (minimum Hamming distance).
 */

export type Bit = 0 | 1
export type Word4 = readonly [Bit, Bit, Bit, Bit]

export const ALL_WORDS: readonly Word4[] = Array.from({ length: 16 }, (_, n) => [
    ((n >> 3) & 1) as Bit,
    ((n >> 2) & 1) as Bit,
    ((n >> 1) & 1) as Bit,
    (n & 1) as Bit
])

export function formatBits(bits: readonly Bit[]): string {
    return bits.join("")
}

/** Reads typed 1s and 0s, ignoring spaces. Anything else is refused. */
export function parseBits(text: string): readonly Bit[] | undefined {
    const compact = text.replace(/\s/g, "")
    if (!/^[01]*$/.test(compact)) return
    return [...compact].map((char) => (char === "1" ? 1 : 0))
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

export type CodeEntry = {
    readonly word: Word4
    readonly codeword: readonly Bit[]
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
