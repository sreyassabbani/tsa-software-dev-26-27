import { type Behavior, measureBehavior } from "./behavior"
import { type CipherStep, validateStep } from "./cipher"
import { type FriendCheck, friendCheck, friendEvidence } from "./friend"
import type { Message } from "./message"
import { probePlan } from "./probe-plan"
import type { Rule } from "./rule"
import { ruleFromSteps } from "./rule-convert"
import { decryptRule, encryptRule, runRule } from "./rule-run"

const validatedInvention = Symbol("validated invention")

export type Invention = {
    readonly [validatedInvention]: true
    readonly message: Message
    readonly rule: Rule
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
    | {
          readonly kind: "invalid"
          readonly reason: string
          readonly stepIndex?: number
          /** Set when the rule runs but the friend can't undo it. */
          readonly friend?: Extract<FriendCheck, { kind: "ambiguous" }>
      }

export type InventionOptions = {
    readonly seed?: number
    /** Carry the returned history into the next message. Supply uniformly random pad letters at the edge. */
    readonly usedPadKeys?: readonly string[]
}

/** An invention from any rule the grammar can express. */
export function createInventionFromRule(
    message: Message,
    rule: Rule,
    { seed = 0, usedPadKeys = [] }: InventionOptions = {}
): InventionResult {
    if (!Number.isSafeInteger(seed)) {
        return { kind: "invalid", reason: "The attack seed must be a safe integer." }
    }
    const length = message.letters.length
    const history = new Set(usedPadKeys.map((key) => key.toUpperCase()))
    let pad: Invention["pad"] = { kind: "none" }
    let currentLength = length

    for (const [stepIndex, step] of rule.steps.entries()) {
        if (step.kind === "move" && step.amount.kind === "pad") {
            const { key } = step.amount
            // A rule made for a shorter message must not wrap its random letters round.
            if (key.length < currentLength) {
                return {
                    kind: "invalid",
                    reason: `You need at least ${currentLength} random letters, one for each letter.`,
                    stepIndex
                }
            }
            if (history.has(key)) {
                return {
                    kind: "invalid",
                    reason: "Those random letters have been used before. They can’t be used twice.",
                    stepIndex
                }
            }
            history.add(key)
            pad = { kind: "fresh", letters: currentLength }
        }
        if (step.kind === "decoys") currentLength += Math.floor(currentLength / step.every)
    }

    const check = friendCheck(rule, message)
    if (check.kind === "ambiguous") {
        return {
            kind: "invalid",
            reason: friendEvidence(check),
            stepIndex: check.stepIndex,
            friend: check
        }
    }

    const { probeLength, jointCycle } = probePlan(rule, length)
    const apply = (letters: string) => runRule(rule, letters, message.shape)
    const behavior =
        pad.kind === "fresh"
            ? measureBehavior(apply, length)
            : measureBehavior(apply, probeLength, jointCycle)
    const invention: Invention = Object.freeze({
        [validatedInvention]: true as const,
        message,
        rule,
        behavior: Object.freeze(behavior),
        seed,
        pad: Object.freeze(pad),
        ciphertext: encryptRule(rule, message)
    })
    return { kind: "valid", invention, usedPadKeys: Object.freeze([...history]) }
}

/** The older entry point for fixed cipher steps, which are special cases of a rule. */
export function createInvention(
    message: Message,
    input: readonly CipherStep[],
    options: InventionOptions = {}
): InventionResult {
    const steps: CipherStep[] = []
    let currentLength = message.letters.length
    for (const [stepIndex, candidate] of input.entries()) {
        if (steps.at(-1)?.kind === "homophonic") {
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
        if (result.step.kind === "decoys") {
            currentLength += Math.floor(currentLength / result.step.every)
        }
        steps.push(Object.freeze(result.step))
    }
    return createInventionFromRule(message, ruleFromSteps(steps), options)
}

export function encrypt(invention: Invention): string {
    return invention.ciphertext
}

/** Returns the original A–Z letters. The display text is kept on the message. */
export function decrypt({ rule, ciphertext, message }: Invention): string {
    return decryptRule(rule, ciphertext, message.shape)
}
