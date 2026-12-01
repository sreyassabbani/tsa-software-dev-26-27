/**
 * The copy of the learner's instructions Snag holds from 1883 on. It must show
 * exactly what the attack is given: a step whose secret the attack has to guess
 * (more than one version to try, or too many to try) shows a ? for that secret.
 */
import { describeRule } from "@/labs/secret-messages/describe"
import { choices } from "@/labs/secret-messages/instruction-choices"
import type { Rule, RuleStep } from "@/labs/secret-messages/rule"
import { hidden } from "./script"

export function keepsSecret(step: RuleStep): boolean {
    const options = choices(step)
    return options === undefined || options.steps.length > 1
}

function masked(step: RuleStep, shown: string): string {
    switch (step.kind) {
        case "move":
            if (step.amount.kind === "keyword") return hidden.keyword[step.amount.after]
            return step.amount.kind === "fixed" ? hidden.shift : shown
        case "replace":
            return hidden.table
        case "columns":
            return hidden.columns
        case "decoys":
            return hidden.decoys(step.letters)
        default:
            return shown
    }
}

/** One line per step, with each secret Snag has to guess written as ?. */
export function capturedInstructions(rule: Rule): readonly string[] {
    const lines = describeRule(rule)
    return rule.steps.map((step, at) => {
        const shown = lines[at] ?? ""
        return keepsSecret(step) ? masked(step, shown) : shown
    })
}
