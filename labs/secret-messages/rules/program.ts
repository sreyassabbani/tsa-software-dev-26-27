import { alphabetSize, wrap } from "../cipher"

const validatedRule = Symbol("validated telegram rule")
export const ruleStepLimit = 8

export type RuleStep =
    | { readonly kind: "shift"; readonly by: number }
    | { readonly kind: "progressive-shift"; readonly start: number; readonly increment: number }
    | { readonly kind: "reverse" }
    | { readonly kind: "substitution"; readonly mapping: string }

export type RuleProgram = {
    readonly [validatedRule]: true
    readonly steps: readonly RuleStep[]
}

export type InvalidRuleInput = { readonly kind: "invalid"; readonly reason: string }
export type RuleProgramResult =
    | { readonly kind: "valid"; readonly program: RuleProgram }
    | (InvalidRuleInput & { readonly stepIndex?: number })

export function isRecord(input: unknown): input is object {
    return typeof input === "object" && input !== null && !Array.isArray(input)
}

export function ownValue(input: object, key: PropertyKey): unknown {
    const descriptor = Object.getOwnPropertyDescriptor(input, key)
    return descriptor?.value
}

function hasFields(input: object, ...keys: string[]): boolean {
    const actual = Reflect.ownKeys(input)
    return actual.length === keys.length && keys.every((key) => actual.includes(key))
}

function isWholeNumber(input: unknown): input is number {
    return typeof input === "number" && Number.isSafeInteger(input)
}

function validateStep(input: unknown): RuleStep | InvalidRuleInput {
    if (!isRecord(input)) return { kind: "invalid", reason: "Each step needs its settings." }

    switch (ownValue(input, "kind")) {
        case "shift": {
            const by = ownValue(input, "by")
            return hasFields(input, "kind", "by") && isWholeNumber(by)
                ? { kind: "shift", by: wrap(by) }
                : { kind: "invalid", reason: "A shift needs one whole number." }
        }
        case "progressive-shift": {
            const start = ownValue(input, "start")
            const increment = ownValue(input, "increment")
            if (
                !hasFields(input, "kind", "start", "increment") ||
                !isWholeNumber(start) ||
                !isWholeNumber(increment)
            ) {
                return {
                    kind: "invalid",
                    reason: "Give a whole number for the first move and for the change each time."
                }
            }
            const change = wrap(increment)
            return change === 0
                ? { kind: "shift", by: wrap(start) }
                : { kind: "progressive-shift", start: wrap(start), increment: change }
        }
        case "reverse":
            return hasFields(input, "kind")
                ? { kind: "reverse" }
                : { kind: "invalid", reason: "Writing the message backwards takes no settings." }
        case "substitution": {
            const mapping = ownValue(input, "mapping")
            // A question mark is an unobserved row, and cannot be sent as a replacement.
            if (
                hasFields(input, "kind", "mapping") &&
                typeof mapping === "string" &&
                mapping.length === alphabetSize &&
                /^[A-Za-z?]+$/.test(mapping) &&
                /[A-Za-z]/.test(mapping)
            ) {
                return { kind: "substitution", mapping: mapping.toUpperCase() }
            }
            return {
                kind: "invalid",
                reason: "Give one replacement letter or an unknown row for each of A through Z."
            }
        }
        default:
            return { kind: "invalid", reason: "This step is outside the Telegram rule grammar." }
    }
}

export function createRuleProgram(input: unknown): RuleProgramResult {
    try {
        if (!Array.isArray(input)) return { kind: "invalid", reason: "Give a list of steps." }
        const count = ownValue(input, "length")
        if (!isWholeNumber(count) || count < 1 || count > ruleStepLimit) {
            return { kind: "invalid", reason: `Give between 1 and ${ruleStepLimit} steps.` }
        }

        const steps: RuleStep[] = []
        for (let stepIndex = 0; stepIndex < count; stepIndex++) {
            const step = validateStep(ownValue(input, stepIndex))
            if (step.kind === "invalid") return { ...step, stepIndex }
            steps.push(Object.freeze(step))
        }
        const program: RuleProgram = Object.freeze({
            [validatedRule]: true as const,
            steps: Object.freeze(steps)
        })
        return { kind: "valid", program }
    } catch {
        return { kind: "invalid", reason: "The rule settings could not be read." }
    }
}
