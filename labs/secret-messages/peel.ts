/**
 * Splits captured instructions around the one secret the adversary can't try every
 * value of, so that an older attack can be aimed at that secret alone.
 */
import { alphabet, wrap } from "./cipher"
import { letterLogFrequency } from "./english"
import { type Choices, choices } from "./instruction-choices"
import type { Rule, RuleStep } from "./rule"
import { effectiveTable } from "./rule-run"

/** A secret too big to try out, which an older attack can still work out. */
export type Secret = "repeating-word" | "table" | "starting-key"

function secretOf(step: RuleStep): Secret | undefined {
    if (step.kind === "replace") return "table"
    if (step.kind !== "move" || step.amount.kind !== "keyword") return
    if (step.amount.after === "repeat") return "repeating-word"
    // A key that carries on with the scrambled letters hides its start for good.
    return step.amount.after === "message" ? "starting-key" : undefined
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
    if (!secret || hidden.some((i) => secretOf(steps[i] as RuleStep) !== secret)) return
    if (secret === "starting-key" && hidden.length > 1) return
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
        // A letter moved by its place before the table is beyond counting.
        else if (!foldsIntoTable(step)) return
    }
    // One amount for every letter just becomes part of the secret, unless a patterned
    // table sits between them or the key feeds on the letters it moves.
    const absorbs =
        secret !== "starting-key" &&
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

/**
 * How common each letter should be just before the secret step: English, passed
 * through whatever letter-for-letter changes came first.
 */
export function lettersBefore(steps: readonly RuleStep[]): readonly number[] {
    let to = [...alphabet].map((_, i) => i)
    for (const step of steps) {
        if (step.kind === "replace") {
            const table = effectiveTable(step)
            to = to.map((letter) => alphabet.indexOf(table[letter] as string))
        } else if (step.kind === "move" && step.amount.kind === "fixed") {
            const { by } = step.amount
            to = to.map((letter) => wrap(letter + by))
        }
    }
    const weights = [...letterLogFrequency]
    for (const [english, letter] of to.entries()) {
        weights[letter] = letterLogFrequency[english] as number
    }
    return weights
}
