import { alphabet, alphabetSize, letterIndex, transposeEncrypt, wrap } from "./cipher"

export type Behavior =
    | {
          readonly kind: "single-alphabet"
          readonly mapping: string
          readonly shift: number | undefined
      }
    | {
          readonly kind: "periodic"
          readonly period: number
          readonly shiftsOnly: boolean
          /** Set when each shift is the one before it plus this much, all the way round. */
          readonly climb?: number
      }
    | { readonly kind: "period-unmeasured" }
    | { readonly kind: "aperiodic"; readonly primerLength?: number }
    /** `columns` is set when writing in rows and reading down explains the whole order. */
    | { readonly kind: "transposition"; readonly columns?: number }
    /** Each letter always becomes the same number or mark. */
    | { readonly kind: "symbol-alphabet" }
    | {
          readonly kind: "decoys"
          readonly decoyCount: number
          readonly singleAlphabet: boolean
          readonly shift: number | undefined
      }
    | { readonly kind: "homophonic"; readonly symbolCount: number }

function rotation(mapping: string): number | undefined {
    const offset = letterIndex(mapping[0] as string)
    if ([...mapping].every((letter, index) => letter === alphabet[wrap(index + offset)])) {
        return offset
    }
}

// The prefix function finds a candidate period in one pass, including partial final cycles.
function repeatedPeriod(rows: readonly string[]): number | undefined {
    const prefix = new Uint32Array(rows.length)
    for (let i = 1; i < rows.length; i++) {
        let matched = prefix[i - 1] as number
        while (matched > 0 && rows[i] !== rows[matched]) {
            matched = prefix[matched - 1] as number
        }
        prefix[i] = matched + Number(rows[i] === rows[matched])
    }
    const period = rows.length - (prefix[rows.length - 1] as number)
    return period * 2 <= rows.length ? period : undefined
}

function sameLetterCounts(a: string, b: string): boolean {
    if (a.length !== b.length) return false
    const counts = new Int32Array(alphabetSize)
    for (let i = 0; i < a.length; i++) {
        const ia = letterIndex(a[i] as string)
        const ib = letterIndex(b[i] as string)
        counts[ia] = (counts[ia] ?? 0) + 1
        counts[ib] = (counts[ib] ?? 0) - 1
    }
    return counts.every((diff) => diff === 0)
}

function columnCount(ramps: readonly string[], outputs: readonly string[]) {
    for (let columns = 2; columns <= 12; columns++) {
        if (ramps.every((ramp, i) => transposeEncrypt(ramp, columns) === outputs[i])) return columns
    }
}

/** The step between neighbouring shifts, when it is the same all the way round the cycle. */
function climbOf(rows: readonly string[]): number | undefined {
    const shifts = rows.map((row) => letterIndex(row[0] as string))
    const step = wrap((shifts[1] as number) - (shifts[0] as number))
    const steady = shifts.every(
        (shift, i) => wrap((shifts[(i + 1) % shifts.length] as number) - shift) === step
    )
    return steady ? step : undefined
}

function oneSymbolEach(
    ramps: readonly string[],
    constantOutputs: readonly string[],
    rampOutputs: readonly string[]
): Behavior | undefined {
    const symbols = constantOutputs.map((out) => out.split(" ")[0] as string)
    const constant = constantOutputs.every((out, i) =>
        out.split(" ").every((token) => token === symbols[i])
    )
    const follows = rampOutputs.every(
        (out, track) =>
            out ===
            Array.from(ramps[track] as string, (letter) => symbols[letterIndex(letter)]).join(" ")
    )
    return constant && follows ? { kind: "symbol-alphabet" } : undefined
}

function measureHomophonic(
    ramps: readonly string[],
    constantOutputs: readonly string[],
    rampOutputs: readonly string[]
): Behavior | undefined {
    const letterSets = constantOutputs.map((out) => new Set(out.split(" ").filter(Boolean)))
    if (letterSets.some((set) => set.size === 0)) return undefined
    const seen = new Set<string>()
    let totalSymbols = 0
    for (const set of letterSets) {
        totalSymbols += set.size
        for (const token of set) seen.add(token)
    }
    if (seen.size !== totalSymbols || !letterSets.some((set) => set.size > 1)) {
        return undefined
    }
    const matchesRamps = rampOutputs.every((out, track) => {
        const tokens = out.split(" ")
        const ramp = ramps[track] as string
        return (
            tokens.length === ramp.length &&
            tokens.every((token, i) => letterSets[letterIndex(ramp[i] as string)]?.has(token))
        )
    })
    return matchesRamps ? { kind: "homophonic", symbolCount: seen.size } : undefined
}

function stripIndices(text: string, drop: ReadonlySet<number>): string {
    let out = ""
    for (let i = 0; i < text.length; i++) {
        if (!drop.has(i)) out += text[i]
    }
    return out
}

function measureDecoys(
    length: number,
    ramps: readonly string[],
    constantOutputs: readonly string[],
    rampOutputs: readonly string[]
): Behavior | undefined {
    const zero = constantOutputs[0] as string
    const nullIndices = new Set<number>()
    for (let j = 0; j < zero.length; j++) {
        const ch = zero[j]
        if (constantOutputs.every((out) => out[j] === ch)) {
            nullIndices.add(j)
        }
    }
    if (nullIndices.size === 0 || zero.length - nullIndices.size !== length) {
        return undefined
    }
    const strippedConst = constantOutputs.map((out) => stripIndices(out, nullIndices))
    const monoLetters = strippedConst.every((out) => [...out].every((ch) => ch === out[0]))
    const singleAlphabet =
        monoLetters &&
        rampOutputs.every((out, track) => {
            const payload = stripIndices(out, nullIndices)
            const ramp = ramps[track] as string
            return [...ramp].every(
                (letter, i) => payload[i] === strippedConst[letterIndex(letter)]?.[0]
            )
        })
    if (!singleAlphabet) {
        return {
            kind: "decoys",
            decoyCount: nullIndices.size,
            singleAlphabet: false,
            shift: undefined
        }
    }
    const mapping = strippedConst.map((out) => out[0] as string).join("")
    return {
        kind: "decoys",
        decoyCount: nullIndices.size,
        singleAlphabet: true,
        shift: rotation(mapping)
    }
}

export function measureBehavior(
    encrypt: (probe: string) => string,
    length: number,
    jointCycle?: number
): Behavior {
    const constant = [...alphabet].map((letter) => letter.repeat(length))
    // At every position each letter is tested with two different histories.
    const ramps = [...alphabet].map((_, start) =>
        Array.from({ length }, (_, i) => alphabet[(start + i) % alphabetSize]).join("")
    )
    const constantOutputs = constant.map(encrypt)
    const zero = constantOutputs[0] as string
    const impulse = `B${"A".repeat(length - 1)}`
    const changed = encrypt(impulse)
    const lag = [...changed].findIndex((letter, i) => i > 0 && letter !== zero[i])
    const rampOutputs = ramps.map(encrypt)

    if (zero.includes(" ")) {
        return (
            measureHomophonic(ramps, constantOutputs, rampOutputs) ??
            oneSymbolEach(ramps, constantOutputs, rampOutputs) ?? { kind: "aperiodic" }
        )
    } else if (zero.length > length) {
        const decoys = measureDecoys(length, ramps, constantOutputs, rampOutputs)
        if (decoys) return decoys
    } else if (
        constantOutputs.every((out, c) => out === constant[c]) &&
        rampOutputs[0] !== ramps[0] &&
        sameLetterCounts(rampOutputs[0] as string, ramps[0] as string)
    ) {
        const columns = columnCount(ramps, rampOutputs)
        return columns === undefined
            ? { kind: "transposition" }
            : { kind: "transposition", columns }
    }

    const positionOnly =
        lag === -1 &&
        ramps.every((ramp, track) =>
            [...ramp].every(
                (letter, i) => constantOutputs[letterIndex(letter)]?.[i] === rampOutputs[track]?.[i]
            )
        )
    if (!positionOnly) {
        const outputs = [...constantOutputs, ...rampOutputs, changed]
        const isAutokey =
            lag > 0 &&
            [...constant, ...ramps, impulse].every((probe, track) => {
                const expected = [...probe]
                    .map((letter, i) => {
                        const key = i < lag ? zero[i] : probe[i - lag]
                        return alphabet[wrap(letterIndex(letter) + letterIndex(key as string))]
                    })
                    .join("")
                return outputs[track] === expected
            })
        return isAutokey ? { kind: "aperiodic", primerLength: lag } : { kind: "aperiodic" }
    }

    // A short repeating prefix cannot establish the period of the whole stack.
    if (jointCycle !== undefined && jointCycle * 2 > length) {
        return { kind: "period-unmeasured" }
    }
    const rows = Array.from({ length }, (_, i) =>
        constantOutputs.map((output) => output[i]).join("")
    )
    const period = repeatedPeriod(rows)
    if (period === 1) {
        const mapping = rows[0] as string
        return { kind: "single-alphabet", mapping, shift: rotation(mapping) }
    }
    if (period !== undefined) {
        const cycle = rows.slice(0, period)
        const shiftsOnly = cycle.every((row) => rotation(row) !== undefined)
        const climb = shiftsOnly ? climbOf(cycle) : undefined
        return {
            kind: "periodic",
            period,
            shiftsOnly,
            ...(climb === undefined ? {} : { climb })
        }
    }
    return { kind: "aperiodic" }
}
