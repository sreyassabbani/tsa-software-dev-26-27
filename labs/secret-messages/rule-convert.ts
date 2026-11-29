/** Every fixed `CipherStep` is a special case of the grammar. */
import { alphabet, type CipherStep } from "./cipher"
import type { Rule, RuleStep } from "./rule"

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

/** Only for steps that `validateStep` has already accepted. */
export function ruleFromSteps(steps: readonly CipherStep[]): Rule {
    return Object.freeze({ steps: Object.freeze(steps.map(toRuleStep)) }) as Rule
}
