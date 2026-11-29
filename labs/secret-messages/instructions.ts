/**
 * From 1883 the adversary works the way Kerckhoffs said a designer must assume:
 * it holds the friend's instructions. Only values the friend keeps secret are
 * unknown, and where there are few possible values it tries every one.
 */
import { alphabet, wrap } from "./cipher"
import { quadgramScorer } from "./english"
import type { Rule, RuleStep } from "./rule"
import { ruleLimits } from "./rule"
import { decryptRule, effectiveTable } from "./rule-run"
import type { Shape } from "./shape"

export type CapturedEvidence = {
    readonly kind: "captured-instructions"
    /** What the adversary used, one sentence each. */
    readonly used: readonly string[]
    /** How many versions of the instructions it tried. */
    readonly tried: number
    readonly plaintext: string
}

/** Enough for several small secrets together, and still under a second on a phone. */
const searchBudget = 20_000

// Tables that follow from a pattern anyone can guess once told a table is used:
// the alphabet reversed, keyboard neighbours and neighbouring pairs swapped.
const keyboard = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
const neighbour = (by: number) =>
    [...alphabet].map((letter) => {
        const row = keyboard.find((keys) => keys.includes(letter)) as string
        return row[(row.indexOf(letter) + by + row.length) % row.length]
    })
const patterns = [
    [...alphabet].reverse(),
    neighbour(1),
    neighbour(-1),
    [...alphabet].map((_, i) => alphabet[i ^ 1])
].map((table) => table.join(""))

type Choices = { readonly steps: readonly RuleStep[]; readonly line?: string }

const range = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i)

const shifts: Choices = {
    steps: range(1, 25).map((by) => ({ kind: "move", amount: { kind: "fixed", by } })),
    line: "There were only 25 possible amounts to move by."
}

/** Every version of one step the adversary has to try, or nothing if its secret is too big. */
function choices(step: RuleStep): Choices | undefined {
    switch (step.kind) {
        case "reverse":
            return { steps: [step] }
        case "move":
            if (step.amount.kind === "fixed") return shifts
            return step.amount.kind === "position" ? { steps: [step] } : undefined
        case "replace": {
            const table = effectiveTable(step)
            if (patterns.includes(table.join(""))) return { steps: [step] }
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
        case "several-symbols":
            return
    }
}

export function readWithInstructions(
    rule: Rule,
    scrambled: string,
    shape: Shape
): CapturedEvidence | undefined {
    const options: Choices[] = []
    let total = 1
    for (const step of rule.steps) {
        const found = choices(step)
        if (!found) return
        options.push(found)
        total *= found.steps.length
        if (total > searchBudget) return
    }
    let best = ""
    let bestScore = Number.NEGATIVE_INFINITY
    for (let n = 0; n < total; n++) {
        let rest = n
        const steps = options.map(({ steps }) => {
            const step = steps[rest % steps.length] as RuleStep
            rest = Math.floor(rest / steps.length)
            return step
        })
        const plaintext = decryptRule({ steps } as unknown as Rule, scrambled, shape)
        // An average, so a reading isn't preferred merely for keeping more letters.
        const score = quadgramScorer(plaintext)() / Math.max(1, plaintext.length - 3)
        if (score > bestScore) {
            best = plaintext
            bestScore = score
        }
    }
    const lines = [...new Set(options.flatMap(({ line }) => (line ? [line] : [])))]
    return {
        kind: "captured-instructions",
        used: lines.length > 0 ? lines : ["Your instructions had no secret in them."],
        tried: total,
        plaintext: best
    }
}
