import type { ClapRule } from "./rule"

export type ClapRuleResult =
    | { readonly kind: "valid"; readonly rule: ClapRule }
    | { readonly kind: "invalid"; readonly reason: string }

/** Validate untrusted instructions before they enter the evaluator. */
export function createClapRule(input: unknown): ClapRuleResult {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
        return { kind: "invalid", reason: "Give an instruction first." }
    }
    const value = input as Record<string, unknown>
    const start = value.start
    if (!Number.isInteger(start) || (start as number) < 0 || (start as number) > 15) {
        return { kind: "invalid", reason: "Start with a whole number from 0 to 15." }
    }
    if (value.kind === "counter" && Object.keys(value).length === 2) {
        return { kind: "valid", rule: Object.freeze({ kind: "counter", start }) as ClapRule }
    }
    if (
        value.kind === "stride" &&
        Object.keys(value).length === 3 &&
        Number.isInteger(value.every) &&
        (value.every as number) >= 1 &&
        (value.every as number) <= 16
    ) {
        return {
            kind: "valid",
            rule: Object.freeze({ kind: "stride", start, every: value.every }) as ClapRule
        }
    }
    return { kind: "invalid", reason: "Give a whole number of beats between claps." }
}
