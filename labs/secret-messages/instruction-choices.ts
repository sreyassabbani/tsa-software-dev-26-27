/** What the captured instructions leave open about one step. */
import { alphabet, wrap } from "./cipher"
import { type RuleStep, ruleLimits } from "./rule"
import { effectiveTable } from "./rule-run"

// Tables that follow from a pattern anyone can guess once told a table is used:
// the alphabet reversed, keyboard neighbours, neighbouring pairs swapped, and
// numbers counted off in alphabet order.
const keyboard = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
const neighbour = (by: number) =>
    [...alphabet].map((letter) => {
        const row = keyboard.find((keys) => keys.includes(letter)) as string
        return row[(row.indexOf(letter) + by + row.length) % row.length]
    })
const numbered = (first: number, width: number, backwards: boolean) =>
    [...alphabet].map((_, i) => String(first + (backwards ? 25 - i : i)).padStart(width, "0"))
const patterns = [
    [...alphabet].reverse(),
    neighbour(1),
    neighbour(-1),
    [...alphabet].map((_, i) => alphabet[i ^ 1]),
    ...[0, 1].flatMap((first) =>
        [1, 2].flatMap((width) => [numbered(first, width, false), numbered(first, width, true)])
    )
].map((table) => table.join(" "))

export type Choices = { readonly steps: readonly RuleStep[]; readonly line?: string }

const range = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i)

const shifts: Choices = {
    steps: range(1, 25).map((by) => ({ kind: "move", amount: { kind: "fixed", by } })),
    line: "There were only 25 possible amounts to move by."
}

/** Every version of one step the adversary has to try, or nothing if its secret is too big. */
export function choices(step: RuleStep): Choices | undefined {
    switch (step.kind) {
        case "reverse":
            return { steps: [step] }
        case "move":
            if (step.amount.kind === "fixed") return shifts
            return step.amount.kind === "position" ? { steps: [step] } : undefined
        case "replace": {
            const table = effectiveTable(step)
            if (patterns.includes(table.join(" "))) return { steps: [step] }
            const by = alphabet.indexOf(table[0] as string)
            const rotated = table.every((to, i) => to === alphabet[wrap(i + by)])
            return by >= 0 && rotated ? shifts : undefined
        }
        case "columns": {
            const { min, max } = ruleLimits.columns
            return {
                steps: range(min, max).map((columns) => ({ kind: "columns", columns })),
                line: `There were only ${max - min + 1} possible row lengths.`
            }
        }
        case "decoys": {
            const { min, max } = ruleLimits.decoyEvery
            return {
                steps: range(min, max).map((every) => ({ ...step, every })),
                line: `There were only ${max - min + 1} possible gaps between your extra letters.`
            }
        }
        // Not chosen by the learner: the numbers run in alphabet order, with more for
        // common letters, so whoever knows that much can write the same list out.
        case "several-symbols":
            return {
                steps: [step],
                line: "Your numbers ran in alphabet order, with more for common letters, so I wrote the same list."
            }
    }
}

/** How many ways there are to pick one version of every step. */
export function countVersions(options: readonly Choices[]): number {
    return options.reduce((total, { steps }) => total * steps.length, 1)
}

/** The `n`th way, counting like an odometer. */
export function version(options: readonly Choices[], n: number): readonly RuleStep[] {
    let rest = n
    return options.map(({ steps }) => {
        const step = steps[rest % steps.length] as RuleStep
        rest = Math.floor(rest / steps.length)
        return step
    })
}
