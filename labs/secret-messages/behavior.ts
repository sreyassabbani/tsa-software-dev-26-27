import { alphabet, alphabetSize, letterIndex, wrap } from "./cipher"

export type Behavior =
    | {
          readonly kind: "single-alphabet"
          readonly mapping: string
          readonly shift: number | undefined
      }
    | { readonly kind: "periodic"; readonly period: number; readonly shiftsOnly: boolean }
    | { readonly kind: "period-unmeasured" }
    | { readonly kind: "aperiodic"; readonly primerLength?: number }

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
        return {
            kind: "periodic",
            period,
            shiftsOnly: rows.slice(0, period).every((row) => rotation(row) !== undefined)
        }
    }
    return { kind: "aperiodic" }
}
