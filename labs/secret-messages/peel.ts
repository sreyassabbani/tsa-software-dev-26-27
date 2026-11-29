/**
 * Splits captured instructions around the one secret the adversary can't try every
 * value of, so that an older attack can be aimed at that secret alone.
 */
import { type Choices, choices } from "./instruction-choices"
import type { Rule, RuleStep } from "./rule"

/**
 * A secret too big to try out, which an older attack can still work out. After a
 * key that carries on with the scrambled letters, only its first word is secret.
 */
export type Secret = "repeating-word" | "table" | "starting-key" | "scrambled-key"

function secretOf(step: RuleStep): Secret | undefined {
    if (step.kind === "replace") return "table"
    if (step.kind !== "move" || step.amount.kind !== "keyword") return
    if (step.amount.after === "repeat") return "repeating-word"
    return step.amount.after === "message" ? "starting-key" : "scrambled-key"
}

/**
 * Whether a known step gives the same result on either side of this kind of secret.
 * Amounts added to a letter can be added in either order. Reordering and extra
 * letters don't care which letter sits in a place.
 */
function swappable(step: RuleStep, secret: Secret): boolean {
    if (secret === "repeating-word") return step.kind === "move"
    if (secret === "table") return ["reverse", "columns", "decoys"].includes(step.kind)
    return false
}

/** A known change of letters that a secret table simply swallows. */
function foldsIntoTable(step: RuleStep): boolean {
    return step.kind === "replace" || (step.kind === "move" && step.amount.kind === "fixed")
}

function movesByPlace(step: RuleStep): boolean {
    return step.kind === "move" && step.amount.kind === "position"
}

export type Peeled = {
    readonly secret: Secret
    /** Known steps done before the secret one, undone after it is solved. */
    readonly before: readonly Choices[]
    /** The secret steps themselves. */
    readonly core: readonly RuleStep[]
    /** Known steps done after the secret one, undone first. */
    readonly after: readonly Choices[]
}

const unchanged: Choices = { steps: [{ kind: "move", amount: { kind: "fixed", by: 0 } }] }

export function peel({ steps }: Rule): Peeled | undefined {
    const options = steps.map(choices)
    const hidden = steps.flatMap((_, i) => (options[i] ? [] : [i]))
    const first = hidden[0]
    const last = hidden.at(-1)
    if (first === undefined || last === undefined) return
    const secret = secretOf(steps[first] as RuleStep)
    if (
        !secret ||
        secret === "scrambled-key" ||
        hidden.some((i) => secretOf(steps[i] as RuleStep) !== secret)
    )
        return
    const selfFed = secret === "starting-key"
    if (selfFed && hidden.length > 1) return
    // Two secrets stay one secret of the same kind only if nothing between them interferes.
    const core = steps.slice(first, last + 1)
    if (core.some((step, i) => options[first + i] && !swappable(step, secret))) return

    const before: Choices[] = []
    const moved: Choices[] = []
    for (let i = first - 1; i >= 0; i--) {
        const step = steps[i] as RuleStep
        const choice = options[i] as Choices
        // Only an unbroken run next to the secret can cross to its other side.
        if (before.length === 0 && swappable(step, secret)) moved.unshift(choice)
        else if (secret !== "table") before.unshift(choice)
        // Known moves by place stay outside the table: counting allows for them.
        else if (movesByPlace(step)) before.unshift(choice)
        // Nothing earlier than such a move can be folded in or carried past it.
        else if (before.length > 0 || !foldsIntoTable(step)) return
    }
    // One amount for every letter just becomes part of the secret, unless a patterned
    // table sits between them or the key feeds on the letters it moves.
    const absorbs =
        !selfFed &&
        !steps.some((step, i) => step.kind === "replace" && options[i]?.steps.length === 1)
    const known = (list: readonly (Choices | undefined)[]) =>
        list.flatMap((choice) => {
            if (!choice) return []
            const sample = choice.steps[0] as RuleStep
            const oneAmount = sample.kind === "move" && sample.amount.kind === "fixed"
            return [absorbs && oneAmount ? unchanged : choice]
        })
    return {
        secret,
        before: known(before),
        core,
        after: known([...moved, ...options.slice(first)])
    }
}
