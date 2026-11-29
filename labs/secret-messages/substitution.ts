import { countOccurrences, rankCounts } from "../../engine/counting"
import { createRandom, type Random } from "../../engine/random"
import { hillClimb } from "../../engine/search"
import { alphabet, alphabetSize, letterIndex, wrap } from "./cipher"
import { lettersByFrequency, quadgramScorer } from "./english"

type FrequencyMatch = {
    readonly symbol: string
    readonly count: number
    readonly firstGuess: string
    readonly matchedTo: string
}

export type CountingEvidence = {
    readonly kind: "letter-counting"
    readonly frequency: FrequencyMatch
    readonly plaintext: string
}

const climbs = 32
const agreement = 6

function swap(mapping: readonly number[], random: Random): number[] {
    const a = random.int(alphabetSize)
    const b = (a + 1 + random.int(alphabetSize - 1)) % alphabetSize
    const next = [...mapping]
    next[a] = mapping[b] as number
    next[b] = mapping[a] as number
    return next
}

export function crackSubstitution(
    ciphertext: string,
    seed: number,
    shiftOnly: boolean,
    /** Known moves by place, made before the letters were swapped. */
    moved?: readonly number[]
): CountingEvidence {
    const counts = rankCounts(countOccurrences(ciphertext))
    const mostCommon = counts[0]
    if (mostCommon === undefined) {
        throw new Error("Letter counting needs a ciphertext with letters.")
    }
    const symbols = counts.map(({ item }) => item).join("")
    const ranked = symbols + [...alphabet].filter((letter) => !symbols.includes(letter)).join("")
    const frequencyKey: number[] = []
    for (const [rank, letter] of [...ranked].entries()) {
        frequencyKey[letterIndex(letter)] = lettersByFrequency[rank] as number
    }

    const score = quadgramScorer(ciphertext, moved)
    let key = frequencyKey
    if (shiftOnly) {
        // A rotation has only 26 possible keys. Rank all of them for a complete search.
        let bestScore = Number.NEGATIVE_INFINITY
        for (let shift = 0; shift < alphabetSize; shift++) {
            const candidate = frequencyKey.map((_, input) => wrap(input - shift))
            const rating = score(candidate)
            if (rating > bestScore) {
                key = candidate
                bestScore = rating
            }
        }
    } else {
        const random = createRandom(seed)
        let best = Number.NEGATIVE_INFINITY
        let reached = 0
        // One climb at a time: once separate climbs keep arriving at the same best
        // key, more of them are very unlikely to beat it.
        for (let climb = 0; climb < climbs && reached < agreement; climb++) {
            const result = hillClimb({
                random,
                start(random) {
                    if (climb === 0) return frequencyKey
                    // Nearby seeds keep useful frequency matches while escaping local peaks.
                    let candidate = frequencyKey
                    for (let i = 0; i < 7; i++) {
                        candidate = swap(candidate, random)
                    }
                    return candidate
                },
                tweak: swap,
                score,
                restarts: 1,
                patience: 900
            })
            if (result.score > best) {
                best = result.score
                key = result.best
                reached = 1
            } else if (result.score === best) reached++
        }
    }

    const read = Array.from(ciphertext, (letter, i) => {
        const matched = key[letterIndex(letter)] as number
        return alphabet[wrap(matched - (moved?.[i] ?? 0))]
    }).join("")

    return {
        kind: "letter-counting",
        frequency: {
            symbol: mostCommon.item,
            count: mostCommon.count,
            firstGuess: alphabet[frequencyKey[letterIndex(mostCommon.item)] as number] as string,
            matchedTo: alphabet[key[letterIndex(mostCommon.item)] as number] as string
        },
        plaintext: read
    }
}

/**
 * Numbers or marks standing for letters count the same way. Each symbol is first
 * given a stand-in letter, in order of appearance, and the evidence shows the symbol.
 */
export function crackSymbols(ciphertext: string, seed: number): CountingEvidence {
    const symbols = ciphertext.includes(" ") ? ciphertext.split(" ") : [...ciphertext]
    const kinds = [...new Set(symbols)].slice(0, alphabetSize)
    const standIns = symbols.map((symbol) => alphabet[kinds.indexOf(symbol)] ?? "").join("")
    const evidence = crackSubstitution(standIns, seed, false)
    const symbol = kinds[letterIndex(evidence.frequency.symbol)] as string
    return { ...evidence, frequency: { ...evidence.frequency, symbol } }
}
