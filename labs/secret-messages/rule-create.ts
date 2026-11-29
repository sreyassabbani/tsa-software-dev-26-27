/** The only way a rule enters the engine: from the translator, from an example or from an editor. */
import type { DetailKey } from "./details"
import { type Replacement, type Rule, type RuleStep, ruleLimits, writesSymbols } from "./rule"
import { createAmount, type RuleContext } from "./rule-amount"
import { fields, kindOf, oneOf, Refusal, refuse, unreadable, within, word } from "./rule-input"

export type { RuleContext } from "./rule-amount"

export type RuleResult =
    | { readonly kind: "valid"; readonly rule: Rule }
    | {
          readonly kind: "invalid"
          readonly reason: string
          readonly detail?: DetailKey
          readonly stepIndex?: number
      }

// A letter, up to two digits, or one other visible character.
const written = /^(?:[A-Z]|[0-9]{1,2}|[^A-Za-z0-9\s\p{C}])$/u

function createTable(input: unknown): readonly Replacement[] {
    const which = "Say which letter turns into what."
    if (!Array.isArray(input) || input.length > 52) refuse(which, "letters-table")
    const table = new Map<string, string>()
    for (const entry of input) {
        const { from, to } = fields(entry, ["from", "to"])
        const letter = word(from, 1, which, "letters-table")
        const symbol = typeof to === "string" && /^[a-z]$/.test(to) ? to.toUpperCase() : to
        if (typeof symbol !== "string" || !written.test(symbol)) {
            refuse(`${letter} has to turn into a letter, a number up to 99 or one symbol.`)
        }
        if ((table.get(letter) ?? symbol) !== symbol) {
            refuse(`${letter} is listed twice with different results.`, "letters-table")
        }
        table.set(letter, symbol)
    }
    const changes = [...table]
        .filter(([from, to]) => from !== to)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([from, to]) => Object.freeze({ from, to }))
    if (changes.length === 0) refuse("No letter changes yet.", "letters-table")
    return Object.freeze(changes)
}

function createStep(input: unknown, needed: number, take: (n: number) => string | undefined) {
    const kind = kindOf(input)
    let step: RuleStep
    if (kind === "replace") {
        step = { kind, table: createTable(fields(input, ["kind", "table"]).table) }
    } else if (kind === "move") {
        const { amount } = fields(input, ["kind", "amount"])
        step = { kind, amount: Object.freeze(createAmount(amount, needed, take)) }
    } else if (kind === "reverse") {
        step = { kind, unit: oneOf(fields(input, ["kind", "unit"]).unit, ["message", "word"]) }
    } else if (kind === "columns") {
        const { min, max } = ruleLimits.columns
        const reason = `Each row can hold ${min} to ${max} letters.`
        const { columns } = fields(input, ["kind", "columns"])
        step = { kind, columns: within(columns, ruleLimits.columns, reason, "column-count") }
    } else if (kind === "decoys") {
        const data = fields(input, ["kind", "every", "letters"])
        const { min, max } = ruleLimits.decoyEvery
        const spacing = `Extra letters can come after every ${min} to ${max} letters.`
        const which = `Name 1 to ${ruleLimits.decoyLetters} extra letters.`
        step = {
            kind,
            every: within(data.every, ruleLimits.decoyEvery, spacing, "decoy-spacing"),
            letters: word(data.letters, ruleLimits.decoyLetters, which, "decoy-letters")
        }
    } else if (kind === "several-symbols") {
        const { spread } = fields(input, ["kind", "spread"])
        step = { kind, spread: oneOf(spread, ["light", "balanced"], "letters-table") }
    } else {
        return refuse(unreadable)
    }
    return Object.freeze(step)
}

export function createRule(input: unknown, context: RuleContext): RuleResult {
    const steps: RuleStep[] = []
    try {
        const list = fields(input, ["steps"]).steps
        if (!Array.isArray(list) || list.length === 0) {
            refuse("Your rule doesn’t change anything yet.", "what-happens")
        }
        if (list.length > ruleLimits.steps) {
            refuse(`Use ${ruleLimits.steps} steps or fewer.`)
        }
        let length = context.letters
        let used = 0
        let extras = 0
        const take = (count: number) => {
            const letters = context.pad?.slice(used, used + count)
            used += count
            return letters
        }
        for (const candidate of list) {
            const last = steps.at(-1)
            if (last && writesSymbols(last)) {
                refuse("Numbers and symbols can’t be changed again. Make that your last step.")
            }
            const step = createStep(candidate, length, take)
            if (step.kind === "decoys") {
                if (++extras > ruleLimits.decoySteps) refuse("Add extra letters twice at most.")
                length += Math.floor(length / step.every)
            }
            steps.push(step)
        }
    } catch (error) {
        if (!(error instanceof Refusal)) throw error
        return {
            kind: "invalid",
            reason: error.reason,
            detail: error.detail,
            stepIndex: steps.length
        }
    }
    return { kind: "valid", rule: Object.freeze({ steps: Object.freeze(steps) }) as Rule }
}
