/**
 * From 1883, for rules that mix known steps with one bigger secret: undo what the
 * instructions give away, then use an older attack on what is left.
 */
import { countOccurrences, indexOfCoincidence } from "../../engine/counting"
import { autokeyReadings } from "./autokey"
import { alphabet } from "./cipher"
import { quadgramScorer } from "./english"
import { countVersions, version } from "./instruction-choices"
import { finished, undid } from "./instruction-words"
import { repeatingKeyReadings } from "./kasiski"
import { lettersBefore, type Peeled } from "./peel"
import type { Rule, RuleStep } from "./rule"
import { ruleLimits, writesSymbols } from "./rule"
import { decryptRule, shapeAfter } from "./rule-run"
import type { Shape } from "./shape"
import { crackSubstitution } from "./substitution"

/** Most combinations of known steps to try, set by what one attempt costs. */
const versionBudget = { "repeating-word": 200, "starting-key": 300, table: 200 } as const
/** Starting-key lengths worth reading in full for each combination. */
const startingKeysRead = 1

export type Reading = {
    readonly plaintext: string
    readonly used: readonly string[]
    readonly tried: number
}

const undo = (steps: readonly RuleStep[], text: string, shape: Shape) =>
    decryptRule({ steps } as unknown as Rule, text, shape)

/** Symbols from the learner's own table are swapped for stand-in letters, then counted. */
function standIns(scrambled: string): string {
    const symbols = scrambled.includes(" ") ? scrambled.split(" ") : [...scrambled]
    const kinds = [...new Set(symbols)]
    return symbols.map((symbol) => alphabet[kinds.indexOf(symbol)] ?? "").join("")
}

/** How often the same three symbols turn up twice. Swapping letters can't change it. */
function repetition(text: string): number {
    const runs = Array.from({ length: text.length - 2 }, (_, i) => text.slice(i, i + 3))
    return indexOfCoincidence(countOccurrences(runs))
}

/**
 * Searching for a whole table is slow, so only the order that leaves the most
 * repetition gets searched. The right order brings a message's repeated words back.
 */
function readTable({ core, after }: Peeled, scrambled: string, shape: Shape, seed: number) {
    const text = core.some(writesSymbols) ? standIns(scrambled) : scrambled
    let best: { rest: string; later: readonly RuleStep[]; repeats: number } | undefined
    for (let a = 0; a < countVersions(after); a++) {
        const later = version(after, a)
        const rest = later.length > 0 ? undo(later, text, shape) : text
        const repeats = repetition(rest)
        if (!best || repeats > best.repeats) best = { rest, later, repeats }
    }
    if (!best || !/^[A-Z]+$/.test(best.rest)) return
    const { plaintext } = crackSubstitution(best.rest, seed, false)
    const used = tell(best.later, finished.counting, [])
    return { plaintext, used, tried: countVersions(after) }
}

function solve(
    secret: "repeating-word" | "starting-key",
    text: string,
    weights: readonly number[]
) {
    if (secret === "repeating-word") {
        return repeatingKeyReadings(text, weights).map(({ plaintext, period }) => ({
            text: plaintext,
            line: finished.repeats(period)
        }))
    }
    return autokeyReadings(text, weights, startingKeysRead, ruleLimits.keyword).map(
        ({ plaintext, primer }) => ({
            text: plaintext,
            line: finished.startingKey(primer.length)
        })
    )
}

export function readStacked(
    peeled: Peeled,
    scrambled: string,
    shape: Shape,
    seed: number
): Reading | undefined {
    const { secret, before, after } = peeled
    if (secret === "table") {
        if (countVersions(after) > versionBudget.table) return
        return readTable(peeled, scrambled, shape, seed)
    }
    const outer = countVersions(after)
    const inner = countVersions(before)
    if (outer * inner > versionBudget[secret]) return

    let best: Reading | undefined
    let bestScore = Number.NEGATIVE_INFINITY
    for (let a = 0; a < outer; a++) {
        const later = version(after, a)
        for (let b = 0; b < inner; b++) {
            const earlier = version(before, b)
            const middle = earlier.reduce(shapeAfter, shape)
            const rest = later.length > 0 ? undo(later, scrambled, middle) : scrambled
            for (const solved of solve(secret, rest, lettersBefore(earlier))) {
                const plaintext =
                    earlier.length > 0 ? undo(earlier, solved.text, shape) : solved.text
                const score = quadgramScorer(plaintext)() / Math.max(1, plaintext.length - 3)
                if (score > bestScore) {
                    bestScore = score
                    const used = tell(later, solved.line, earlier)
                    best = { plaintext, used, tried: outer * inner }
                }
            }
        }
    }
    return best
}

/** The sentences in the order the adversary worked: backwards through the instructions. */
function tell(later: readonly RuleStep[], finish: string, earlier: readonly RuleStep[]) {
    const said = (steps: readonly RuleStep[]) =>
        steps
            .filter(
                (step) => !(step.kind === "move" && step.amount.kind === "fixed" && !step.amount.by)
            )
            .toReversed()
            .map(undid)
    return [...new Set([...said(later), finish, ...said(earlier)])]
}
