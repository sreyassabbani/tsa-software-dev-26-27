import { createArsenal, type Technique } from "../../engine/adversary"
import { diffieHellman } from "./history"
import { findSmallExponent, modInverse, modPow } from "./math"
import { type ExchangeTranscript, type KeyRule, runExchange } from "./rule"

export type KeyInvention = {
    readonly rule: KeyRule
    readonly transcript: ExchangeTranscript
}

export type KeyEvidence = {
    readonly recoveredMaya: number
    readonly sharedKey: number
    readonly methodNote: string
}

const smallClockLimit = 100

const invertibleStep: Technique<KeyInvention, KeyEvidence> = {
    ...diffieHellman,
    id: "invertible-math",
    name: "Undoing the public step",
    attempt({ rule, transcript }) {
        const { base, mod } = transcript.params
        if (rule.mixing === "send-direct") {
            return {
                kind: "broke",
                evidence: {
                    recoveredMaya: transcript.mayaSends,
                    sharedKey: transcript.samSends,
                    methodNote: "Both numbers were sent openly without hiding."
                }
            }
        }
        if (rule.mixing === "add-clock") {
            const recoveredMaya = (transcript.mayaSends - base + mod) % mod
            const sharedKey = (transcript.samSends + recoveredMaya) % mod
            return {
                kind: "broke",
                evidence: {
                    recoveredMaya,
                    sharedKey,
                    methodNote: `Subtracted public ${base} from ${transcript.mayaSends} to get Maya’s secret ${recoveredMaya}.`
                }
            }
        }
        if (rule.mixing === "multiply-clock") {
            const inv = modInverse(base, mod)
            if (inv === undefined) return { kind: "held" }
            const recoveredMaya = (transcript.mayaSends * inv) % mod
            const sharedKey = (transcript.samSends * recoveredMaya) % mod
            return {
                kind: "broke",
                evidence: {
                    recoveredMaya,
                    sharedKey,
                    methodNote: `Divided out public ${base} on the ${mod}-clock to recover ${recoveredMaya}.`
                }
            }
        }
        return { kind: "held" }
    }
}

const smallClockSearch: Technique<KeyInvention, KeyEvidence> = {
    by: "Exhaustive exponent search",
    year: 1977,
    when: "tiny clock",
    id: "small-clock",
    name: "Trying every power on a small clock",
    attempt({ rule, transcript }) {
        if (rule.mixing !== "power-clock" || transcript.params.mod > smallClockLimit) {
            return { kind: "held" }
        }
        const { base, mod } = transcript.params
        const recoveredMaya = findSmallExponent(base, transcript.mayaSends, mod)
        if (recoveredMaya === undefined) return { kind: "held" }
        const sharedKey = modPow(transcript.samSends, recoveredMaya, mod)
        return {
            kind: "broke",
            evidence: {
                recoveredMaya,
                sharedKey,
                methodNote: `Tried all ${mod - 1} powers on the ${mod}-clock until ${base}^${recoveredMaya} matched ${transcript.mayaSends}.`
            }
        }
    }
}

export const arsenal = createArsenal<KeyInvention, KeyEvidence>([invertibleStep, smallClockSearch])

export function createInvention(rule: KeyRule): KeyInvention {
    return { rule, transcript: runExchange(rule) }
}
