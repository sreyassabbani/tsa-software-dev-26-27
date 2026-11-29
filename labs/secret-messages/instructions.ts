/**
 * From 1883 the adversary works the way Kerckhoffs said a designer must assume:
 * it holds the friend's instructions. Only values the friend keeps secret are
 * unknown. Where there are few possible values it tries every one; where one
 * secret is bigger, it undoes the other steps and aims an older attack at it.
 */
import { englishness } from "./english"
import { type Choices, choices, countVersions, version } from "./instruction-choices"
import { type Peeled, peel } from "./peel"
import type { Rule } from "./rule"
import type { Shape } from "./shape"
import type { Era } from "./solvers"
import { readStacked } from "./stacked"
import type { Reading } from "./telling"
import { undoSteps } from "./undo"

export type CapturedEvidence = {
    readonly kind: "captured-instructions"
    /** The year of the newest publication the reading leaned on. */
    readonly era: Era
    /** What the adversary used, one sentence each. */
    readonly used: readonly string[]
    /** How many versions of the instructions it tried. */
    readonly tried: number
    readonly plaintext: string
}

/** Enough for several small secrets together, and still under a second on a phone. */
const searchBudget = 20_000

const isAmount = ({ steps }: Choices) => {
    const step = steps[0]
    return step?.kind === "move" && step.amount.kind === "fixed"
}

/**
 * Several moves by one amount add up to one move, so only their total needs
 * trying. A patterned table between them would break that.
 */
function oneAmount(options: readonly Choices[]): readonly Choices[] {
    const amounts = options.filter(isAmount)
    const table = options.some(({ steps }) => steps.length === 1 && steps[0]?.kind === "replace")
    if (amounts.length < 2 || table) return options
    const still = { kind: "move", amount: { kind: "fixed", by: 0 } } as const
    return options.map((option) => {
        if (!isAmount(option)) return option
        const first = option === amounts[0]
        return { ...option, steps: first ? [still, ...option.steps] : [still] }
    })
}

/** Every secret is small: try each combination and keep the most English reading. */
function readEveryVersion(rule: Rule, scrambled: string, shape: Shape): Reading | undefined {
    const found = rule.steps.map(choices).flatMap((step) => (step ? [step] : []))
    const options = oneAmount(found)
    const total = countVersions(options)
    if (found.length < rule.steps.length || total > searchBudget) return
    let best = ""
    let bestScore = Number.NEGATIVE_INFINITY
    for (let n = 0; n < total; n++) {
        const steps = version(options, n)
        const plaintext = undoSteps(steps, scrambled, shape)
        if (plaintext === undefined) continue
        const score = englishness(plaintext)
        if (score > bestScore) {
            best = plaintext
            bestScore = score
        }
    }
    const lines = [...new Set(options.flatMap(({ line }) => (line ? [line] : [])))]
    return {
        used: lines.length > 0 ? lines : ["Your instructions had no secret in them."],
        tried: total,
        plaintext: best
    }
}

/** Whether this publication has anything new to say about this kind of secret. */
function applies(era: Era, secret: Peeled["secret"] | undefined): boolean {
    if (era === "1925") return secret === "starting-key"
    if (era === "1922") return secret === "repeating-word"
    return secret !== "starting-key"
}

/**
 * `era` limits which older attack may finish the job: comparing letter counts and
 * guessing a starting key each wait until that was published.
 */
export function readWithInstructions(
    rule: Rule,
    scrambled: string,
    shape: Shape,
    seed: number,
    era: Era = "1883"
): CapturedEvidence | undefined {
    const peeled = peel(rule)
    if (!applies(era, peeled?.secret)) return
    const reading = peeled
        ? readStacked(peeled, scrambled, shape, seed, era)
        : readEveryVersion(rule, scrambled, shape)
    return reading && { kind: "captured-instructions", era, ...reading }
}
