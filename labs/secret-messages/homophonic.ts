const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

export type HomophonicSpread = "light" | "balanced"

const LIGHT_COUNTS: Readonly<Record<string, number>> = {
    E: 4,
    T: 3,
    A: 2,
    O: 2,
    I: 2,
    N: 2
}

const BALANCED_COUNTS: Readonly<Record<string, number>> = {
    E: 6,
    T: 4,
    A: 4,
    O: 4,
    I: 3,
    N: 3,
    S: 3,
    R: 3,
    H: 3,
    D: 2,
    L: 2,
    U: 2
}

type HomophonicTable = {
    readonly totalSymbols: number
    readonly pools: readonly (readonly string[])[]
    readonly reverse: ReadonlyMap<string, string>
}

function buildTable(counts: Readonly<Record<string, number>>): HomophonicTable {
    let nextCode = 11
    const pools: string[][] = []
    const reverse = new Map<string, string>()

    for (const letter of ALPHABET) {
        const size = counts[letter] ?? 1
        const pool: string[] = []
        for (let i = 0; i < size; i++) {
            const token = String(nextCode++).padStart(2, "0")
            pool.push(token)
            reverse.set(token, letter)
        }
        pools.push(pool)
    }

    return { totalSymbols: nextCode - 11, pools, reverse }
}

const TABLES: Readonly<Record<HomophonicSpread, HomophonicTable>> = {
    light: buildTable(LIGHT_COUNTS),
    balanced: buildTable(BALANCED_COUNTS)
}

export function homophonicSymbolCount(spread: HomophonicSpread): number {
    return TABLES[spread].totalSymbols
}

/**
 * Replaces each A–Z letter by cycling deterministically through its assigned
 * two-digit codes, flattening frequency spikes for common letters.
 */
export function homophonicEncrypt(letters: string, spread: HomophonicSpread): string {
    const { pools } = TABLES[spread]
    const seen = new Uint32Array(ALPHABET.length)
    const tokens: string[] = []

    for (const letter of letters) {
        const idx = letter.charCodeAt(0) - 65
        const pool = pools[idx]
        if (!pool) {
            throw new Error(`Unsupported letter for homophonic cipher: ${letter}`)
        }
        const turn = seen[idx] ?? 0
        seen[idx] = turn + 1
        tokens.push(pool[turn % pool.length] as string)
    }

    return tokens.join(" ")
}

export function homophonicDecrypt(ciphertext: string, spread: HomophonicSpread): string {
    const { reverse } = TABLES[spread]
    if (ciphertext.length === 0) return ""
    return ciphertext
        .split(" ")
        .map((token) => {
            const letter = reverse.get(token)
            if (!letter) {
                throw new Error(`Unknown homophonic symbol: ${token}`)
            }
            return letter
        })
        .join("")
}
