/**
 * A key-sharing rule as plain data (how each person mixes in their secret, and
 * how big the clock is), and a run of that rule between Maya and Sam. The run
 * records what each person sends in public, which is what Snag's attacks work from.
 */
import { modPow } from "./math"

export type MixingOp = "send-direct" | "add-clock" | "multiply-clock" | "power-clock"
export type ClockSize = "small" | "large"

export type KeyRule = {
    readonly mixing: MixingOp
    readonly clockSize: ClockSize
}

export type ChannelParams = {
    readonly base: number
    readonly mod: number
    readonly mayaSecret: number
    readonly samSecret: number
}

// Fixed numbers, so the same rule always gives the same exchange and anyone can redo it.
// The small clock (11) can be searched by hand; 7919 is past the size Snag will search.
export const PARAMS: Record<ClockSize, ChannelParams> = {
    small: { base: 2, mod: 11, mayaSecret: 4, samSecret: 7 },
    large: { base: 7, mod: 7919, mayaSecret: 313, samSecret: 521 }
}

export type KeyRuleValidation =
    | { readonly kind: "valid"; readonly rule: KeyRule }
    | { readonly kind: "invalid"; readonly reason: string }

/** The only way to get a KeyRule: anything else comes back with a reason the learner can read. */
export function createKeyRule(input: unknown): KeyRuleValidation {
    if (typeof input !== "object" || input === null) {
        return { kind: "invalid", reason: "Choose how to mix each secret and the clock size." }
    }
    const { mixing, clockSize } = input as Partial<KeyRule>
    if (
        mixing !== "send-direct" &&
        mixing !== "add-clock" &&
        mixing !== "multiply-clock" &&
        mixing !== "power-clock"
    ) {
        return { kind: "invalid", reason: "Choose how Maya and Sam combine their secrets." }
    }
    if (clockSize !== "small" && clockSize !== "large") {
        return { kind: "invalid", reason: "Choose the clock size." }
    }
    return { kind: "valid", rule: { mixing, clockSize } }
}

export type ExchangeTranscript = {
    readonly params: ChannelParams
    readonly mayaSends: number
    readonly samSends: number
    readonly mayaFinal: number
    readonly samFinal: number
    readonly agreed: boolean
}

export function runExchange(rule: KeyRule): ExchangeTranscript {
    const params = PARAMS[rule.clockSize]
    const { base, mod, mayaSecret, samSecret } = params
    // Each ends up holding the other's secret, so they agree only if the secrets happen to match.
    if (rule.mixing === "send-direct") {
        return {
            params,
            mayaSends: mayaSecret,
            samSends: samSecret,
            mayaFinal: samSecret,
            samFinal: mayaSecret,
            agreed: mayaSecret === samSecret
        }
    }
    if (rule.mixing === "add-clock") {
        const mayaSends = (base + mayaSecret) % mod
        const samSends = (base + samSecret) % mod
        const mayaFinal = (samSends + mayaSecret) % mod
        const samFinal = (mayaSends + samSecret) % mod
        return { params, mayaSends, samSends, mayaFinal, samFinal, agreed: mayaFinal === samFinal }
    }
    if (rule.mixing === "multiply-clock") {
        const mayaSends = (base * mayaSecret) % mod
        const samSends = (base * samSecret) % mod
        const mayaFinal = (samSends * mayaSecret) % mod
        const samFinal = (mayaSends * samSecret) % mod
        return { params, mayaSends, samSends, mayaFinal, samFinal, agreed: mayaFinal === samFinal }
    }
    const mayaSends = modPow(base, mayaSecret, mod)
    const samSends = modPow(base, samSecret, mod)
    const mayaFinal = modPow(samSends, mayaSecret, mod)
    const samFinal = modPow(mayaSends, samSecret, mod)
    return { params, mayaSends, samSends, mayaFinal, samFinal, agreed: mayaFinal === samFinal }
}

export function describeKeyRule(rule: KeyRule): readonly string[] {
    const { base, mod } = PARAMS[rule.clockSize]
    const clockLine = `Public starting number ${base} on a clock of size ${mod}.`
    if (rule.mixing === "send-direct") {
        return [clockLine, "Send your secret number straight across the channel."]
    }
    if (rule.mixing === "add-clock") {
        return [clockLine, "Add your secret to the number and wrap around the clock."]
    }
    if (rule.mixing === "multiply-clock") {
        return [clockLine, "Multiply the number by your secret and wrap around the clock."]
    }
    return [
        clockLine,
        "Multiply the number by itself your secret number of times, wrapping around the clock."
    ]
}
