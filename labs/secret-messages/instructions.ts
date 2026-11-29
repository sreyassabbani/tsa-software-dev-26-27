/**
 * From 1883 the adversary works the way Kerckhoffs said a designer must assume:
 * it holds the friend's instructions. Only values the friend keeps secret are
 * unknown. Where there are few possible values it tries every one; where one
 * secret is bigger, it undoes the other steps and aims an older attack at it.
 */
import { quadgramScorer } from "./english"
import { choices, countVersions, version } from "./instruction-choices"
import { type Peeled, peel } from "./peel"
import type { Rule } from "./rule"
import { decryptRule } from "./rule-run"
import type { Shape } from "./shape"
import { type Reading, readStacked } from "./stacked"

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

/** Every secret is small: try each combination and keep the most English reading. */
function readEveryVersion(rule: Rule, scrambled: string, shape: Shape): Reading | undefined {
    const options = rule.steps.map(choices).flatMap((found) => (found ? [found] : []))
    const total = countVersions(options)
    if (options.length < rule.steps.length || total > searchBudget) return
    let best = ""
    let bestScore = Number.NEGATIVE_INFINITY
    for (let n = 0; n < total; n++) {
        const steps = version(options, n)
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
        used: lines.length > 0 ? lines : ["Your instructions had no secret in them."],
        tried: total,
        plaintext: best
    }
}

/**
 * `era` limits which older attack may finish the job: guessing a starting key
 * waits until that was published.
 */
export function readWithInstructions(
    rule: Rule,
    scrambled: string,
    shape: Shape,
    seed: number,
    era: "1883" | "1925" = "1883"
): CapturedEvidence | undefined {
    const peeled: Peeled | undefined = peel(rule)
    const needsLater = peeled?.secret === "starting-key"
    if (needsLater !== (era === "1925")) return
    const reading = peeled
        ? readStacked(peeled, scrambled, shape, seed)
        : readEveryVersion(rule, scrambled, shape)
    return reading && { kind: "captured-instructions", ...reading }
}
