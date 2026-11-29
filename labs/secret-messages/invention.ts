import { type Behavior, measureBehavior } from "./behavior"
import { type CipherStep, runCipher, validateStep } from "./cipher"
import type { Message } from "./message"

const validatedInvention = Symbol("validated invention")
const periodProbeBudget = 16_384

export type Invention = {
    readonly [validatedInvention]: true
    readonly message: Message
    readonly steps: readonly CipherStep[]
    readonly behavior: Behavior
    readonly seed: number
    readonly pad: { readonly kind: "none" } | { readonly kind: "fresh"; readonly letters: number }
    readonly ciphertext: string
}

export type InventionResult =
    | {
          readonly kind: "valid"
          readonly invention: Invention
          readonly usedPadKeys: readonly string[]
      }
    | { readonly kind: "invalid"; readonly reason: string; readonly stepIndex?: number }

export type InventionOptions = {
    readonly seed?: number
    /** Carry the returned history into the next message. Supply uniformly random pad letters at the edge. */
    readonly usedPadKeys?: readonly string[]
}

function greatestCommonDivisor(a: number, b: number): number {
    while (b !== 0) {
        const remainder = a % b
        a = b
        b = remainder
    }
    return a
}

export function createInvention(
    message: Message,
    input: readonly CipherStep[],
    { seed = 0, usedPadKeys = [] }: InventionOptions = {}
): InventionResult {
    if (!Number.isSafeInteger(seed)) {
        return { kind: "invalid", reason: "The attack seed must be a safe integer." }
    }

    const length = message.letters.length
    const history = new Set(usedPadKeys.map((key) => key.toUpperCase()))
    const steps: CipherStep[] = []
    let pad: Invention["pad"] = { kind: "none" }
    let probeLength = length
    let jointCycle = 1
    let currentLength = length
    let encodedAsSymbols = false

    for (const [stepIndex, candidate] of input.entries()) {
        if (encodedAsSymbols) {
            return {
                kind: "invalid",
                reason: "Put multiple symbols last—letter steps only work on A–Z letters.",
                stepIndex
            }
        }
        const result = validateStep(candidate, currentLength)
        if (result.kind === "invalid") {
            return { ...result, stepIndex }
        }
        const { step } = result
        if (step.kind === "one-time-pad") {
            if (history.has(step.key)) {
                return {
                    kind: "invalid",
                    reason: "A one-time pad key cannot be used twice.",
                    stepIndex
                }
            }
            history.add(step.key)
            pad = { kind: "fresh", letters: currentLength }
        }
        if (step.kind === "decoys") {
            currentLength += Math.floor(currentLength / step.every)
        }
        if (step.kind === "homophonic") {
            encodedAsSymbols = true
        }
        if (step.kind === "autokey") {
            probeLength = Math.max(probeLength, step.keyword.length * 2 + 1)
        }
        if (step.kind === "repeating-key" && jointCycle * 2 <= periodProbeBudget) {
            const keyLength = step.keyword.length
            jointCycle *= keyLength / greatestCommonDivisor(jointCycle, keyLength)
            if (jointCycle * 2 > periodProbeBudget) {
                jointCycle = Number.POSITIVE_INFINITY
            }
        }
        steps.push(Object.freeze(step))
    }

    // Two joint cycles let the probes distinguish the true period from smaller
    // coincidences. Cap the extra work when coprime keyword lengths compound.
    probeLength = Math.max(probeLength, Math.min(jointCycle * 2, periodProbeBudget))
    const apply = (letters: string) => runCipher(letters, steps, "encrypt")
    const invention: Invention = Object.freeze({
        [validatedInvention]: true as const,
        message,
        steps: Object.freeze(steps),
        behavior: Object.freeze(
            pad.kind === "fresh"
                ? measureBehavior(apply, length)
                : measureBehavior(apply, probeLength, jointCycle)
        ),
        seed,
        pad: Object.freeze(pad),
        ciphertext: apply(message.letters)
    })
    return { kind: "valid", invention, usedPadKeys: Object.freeze([...history]) }
}

export function encrypt(invention: Invention): string {
    return invention.ciphertext
}

/** Returns the original A–Z letters. The display text is kept on the message. */
export function decrypt(invention: Invention): string {
    return runCipher(invention.ciphertext, invention.steps, "decrypt")
}
