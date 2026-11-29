import type { InvalidRuleInput } from "./program"

export const ruleTextLimit = 16_384

export type UnsupportedRuleInput = { readonly kind: "unsupported"; readonly reason: string }
type RuleText =
    | { readonly kind: "letters"; readonly letters: string }
    | InvalidRuleInput
    | UnsupportedRuleInput

export function readRuleText(input: unknown, limit = ruleTextLimit): RuleText {
    if (typeof input !== "string") return { kind: "invalid", reason: "Enter the letters as text." }
    if (input.length > 4 * limit) {
        return { kind: "invalid", reason: `Use at most ${limit} letters with ordinary spacing.` }
    }
    if (!/^[A-Za-z\s.,!?;:'"()‘’“”–—-]*$/.test(input)) {
        return { kind: "unsupported", reason: "Use A–Z letters, spaces, and ordinary punctuation." }
    }

    const letters = input.replace(/[^A-Za-z]/g, "").toUpperCase()
    return letters.length <= limit
        ? { kind: "letters", letters }
        : { kind: "invalid", reason: `Use at most ${limit} letters.` }
}
