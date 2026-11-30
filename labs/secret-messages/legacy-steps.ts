/**
 * Exists only to read drafts saved before the blank-page invent screen, when
 * learners stacked fixed cipher blocks. Nothing new is made from these steps:
 * they become a `Rule`, and the validating constructor then has the last word.
 */
import { alphabet } from "./cipher"
import type { HomophonicSpread } from "./homophonic"
import type { Rule, RuleStep } from "./rule"

export type CipherStep =
    | { readonly kind: "shift"; readonly by: number }
    | { readonly kind: "substitution"; readonly mapping: string }
    | { readonly kind: "repeating-key"; readonly keyword: string }
    | { readonly kind: "autokey"; readonly keyword: string }
    | { readonly kind: "transposition"; readonly columns: number }
    | { readonly kind: "decoys"; readonly every: number; readonly letters: string }
    | { readonly kind: "homophonic"; readonly spread: HomophonicSpread }
    | { readonly kind: "one-time-pad"; readonly key: string }

function toRuleStep(step: CipherStep): RuleStep {
    switch (step.kind) {
        case "shift":
            return { kind: "move", amount: { kind: "fixed", by: step.by } }
        case "substitution":
            return {
                kind: "replace",
                table: [...alphabet]
                    .map((from, i) => ({ from, to: step.mapping[i] as string }))
                    .filter(({ from, to }) => from !== to)
            }
        case "repeating-key":
        case "autokey":
            return {
                kind: "move",
                amount: {
                    kind: "keyword",
                    keyword: step.keyword,
                    after: step.kind === "autokey" ? "message" : "repeat"
                }
            }
        case "one-time-pad":
            return { kind: "move", amount: { kind: "pad", key: step.key } }
        case "transposition":
            return { kind: "columns", columns: step.columns }
        case "decoys":
            return step
        case "homophonic":
            return { kind: "several-symbols", spread: step.spread }
    }
}

/** The result is unchecked: send it through `createRule` before trusting it. */
export function ruleFromSteps(steps: readonly CipherStep[]): Rule {
    return Object.freeze({ steps: Object.freeze(steps.map(toRuleStep)) }) as Rule
}

/** The earliest workbench saved swapped pairs; a step takes a whole alphabet. */
function wholeAlphabet(saved: Record<string, unknown>): CipherStep {
    const mapping = [...alphabet]
    for (const [a, b] of saved.pairs as [string, string][]) {
        mapping[alphabet.indexOf(a)] = b
        mapping[alphabet.indexOf(b)] = a
    }
    return { kind: "substitution", mapping: mapping.join("") }
}

/** Throws on malformed data, so the caller can treat a draft it can't read as lost. */
export function ruleFromSavedSteps(saved: readonly unknown[]): Rule {
    return ruleFromSteps(
        saved.map((entry) => {
            const step = (typeof entry === "object" && entry !== null ? entry : {}) as Record<
                string,
                unknown
            >
            return step.kind === "substitution" && "pairs" in step
                ? wholeAlphabet(step)
                : (step as CipherStep)
        })
    )
}
