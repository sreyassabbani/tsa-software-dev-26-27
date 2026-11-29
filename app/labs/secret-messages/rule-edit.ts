/**
 * Changes a learner makes to the steps of their own rule. Every change goes back
 * through the engine's constructor, so an edit can't produce a rule it wouldn't accept.
 */
import {
    createRule,
    encryptRule,
    type Message,
    type Rule,
    type RuleResult,
    type RuleStep
} from "@/labs/secret-messages"

/** Supplies random letters. It lives at the app's edge; tests pass a fixed one. */
export type NewLetters = (length: number, used: readonly string[]) => string

/**
 * Random letters must be as long as the text their step receives and never sent
 * before. Any that aren't are replaced.
 */
export function withFreshLetters(
    steps: readonly RuleStep[],
    letters: number,
    used: readonly string[],
    newLetters: NewLetters
): readonly RuleStep[] {
    const sent = new Set(used)
    let length = letters
    return steps.map((step) => {
        if (step.kind === "decoys") length += Math.floor(length / Math.max(1, step.every))
        if (step.kind !== "move" || step.amount.kind !== "pad") return step
        const { key } = step.amount
        if (key.length >= length && !sent.has(key)) return step
        return { kind: "move", amount: { kind: "pad", key: newLetters(length, used) } }
    })
}

export type EditContext = {
    readonly letters: number
    readonly used: readonly string[]
    readonly newLetters: NewLetters
}

function rebuild(steps: readonly unknown[], context: EditContext): RuleResult {
    return createRule({ steps }, { letters: context.letters })
}

/** `step` is unchecked: the constructor decides, and says what is missing. */
export function editStep(rule: Rule, index: number, step: unknown, context: EditContext) {
    const steps = rule.steps.map((old, i) => (i === index ? step : old)) as RuleStep[]
    return rebuild(
        withFreshLetters(steps, context.letters, context.used, context.newLetters),
        context
    )
}

/** Nothing is left when the only step goes. */
export function removeStep(rule: Rule, index: number, context: EditContext): Rule | undefined {
    const steps = rule.steps.filter((_, i) => i !== index)
    if (steps.length === 0) return
    const made = rebuild(steps, context)
    return made.kind === "valid" ? made.rule : undefined
}

/** The same rule, ready to send a message of this length. */
export function refreshRule(rule: Rule, context: EditContext): Rule {
    const steps = withFreshLetters(rule.steps, context.letters, context.used, context.newLetters)
    if (steps.every((step, i) => step === rule.steps[i])) return rule
    const made = rebuild(steps, context)
    return made.kind === "valid" ? made.rule : rule
}

/** The scrambled message after each step, so every step can show its own work. */
export function outputsByStep(rule: Rule, message: Message): readonly string[] {
    return rule.steps.map((_, index) => {
        const made = createRule(
            { steps: rule.steps.slice(0, index + 1) },
            { letters: message.letters.length }
        )
        return made.kind === "valid" ? encryptRule(made.rule, message) : ""
    })
}
