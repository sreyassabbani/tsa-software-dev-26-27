/** The secret is a whole table of letters. Every other step is known. */
import { countOccurrences, indexOfCoincidence } from "../../engine/counting"
import { alphabet, letterIndex } from "./cipher"
import { countVersions, version } from "./instruction-choices"
import { finished } from "./instruction-words"
import type { Peeled } from "./peel"
import { type Rule, type RuleStep, writesSymbols } from "./rule"
import { runRule } from "./rule-run"
import type { Shape } from "./shape"
import { crackSubstitution } from "./substitution"
import { type Reading, tell } from "./telling"
import { undoSteps } from "./undo"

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

/** How far each place was moved by the known steps done before the table. */
function movedBy(steps: readonly RuleStep[], length: number, shape: Shape) {
    if (steps.length === 0) return
    return Array.from(runRule({ steps } as unknown as Rule, "A".repeat(length), shape), letterIndex)
}

/**
 * Searching for a whole table is slow, so only the order that leaves the most
 * repetition gets searched. The right order brings a message's repeated words back.
 */
export function readTable(
    { core, before, after }: Peeled,
    scrambled: string,
    shape: Shape,
    seed: number
): Reading | undefined {
    const text = core.some(writesSymbols) ? standIns(scrambled) : scrambled
    let best: { rest: string; later: readonly RuleStep[]; repeats: number } | undefined
    for (let a = 0; a < countVersions(after); a++) {
        const later = version(after, a)
        const rest = undoSteps(later, text, shape)
        if (rest === undefined) continue
        const repeats = repetition(rest)
        // A gap that passes the check by luck takes out only some of the extra
        // letters, so the version that takes out most is believed first.
        const shorter = !best || rest.length < best.rest.length
        const tied = best && rest.length === best.rest.length && repeats > best.repeats
        if (shorter || tied) best = { rest, later, repeats }
    }
    if (!best || !/^[A-Z]+$/.test(best.rest)) return
    // Only moves can sit before the table, so there is one version of each.
    const earlier = version(before, 0)
    const moved = movedBy(earlier, best.rest.length, shape)
    const { plaintext } = crackSubstitution(best.rest, seed, false, moved)
    const finish = moved ? finished.countingMoved : finished.counting
    // Counting has already allowed for the earlier moves, so there is nothing more to tell.
    const used = tell(best.later, finish, [])
    return { plaintext, used, tried: countVersions(after) }
}
