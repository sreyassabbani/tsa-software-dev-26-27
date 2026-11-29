/**
 * From 1883, for rules that mix known steps with one bigger secret: undo what the
 * instructions give away, then use an older attack on what is left.
 */
import { englishness } from "./english"
import { countVersions, version } from "./instruction-choices"
import { type Lens, lensAfter } from "./lens"
import type { Peeled, Secret } from "./peel"
import type { Rule, RuleStep } from "./rule"
import { decryptRule, shapeAfter } from "./rule-run"
import type { Shape } from "./shape"
import { polish } from "./shifted-columns"
import { type Era, type Solved, solve } from "./solvers"
import { readTable } from "./stacked-table"
import { type Reading, tell } from "./telling"
import { undoSteps } from "./undo"

/** Most combinations of known steps to try, set by what one attempt costs. */
const versionBudget: Record<Secret, number> = {
    "repeating-word": 200,
    "starting-key": 300,
    "scrambled-key": 300,
    table: 200
}

type Attempt = {
    readonly plaintext: string
    readonly score: number
    readonly rest: string
    readonly solved: Solved
    readonly later: readonly RuleStep[]
    readonly earlier: readonly RuleStep[]
}

export function readStacked(
    peeled: Peeled,
    scrambled: string,
    shape: Shape,
    seed: number,
    era: Era
): Reading | undefined {
    const { secret, before, after } = peeled
    const outer = countVersions(after)
    if (secret === "table") {
        if (outer > versionBudget.table) return
        return readTable(peeled, scrambled, shape, seed)
    }
    const inner = countVersions(before)
    if (outer * inner > versionBudget[secret]) return

    // No checking of extra letters here: a letter the older attack got wrong is
    // no sign that the version of the earlier steps is wrong.
    const undoEarlier = (earlier: readonly RuleStep[], text: string) =>
        earlier.length > 0 ? decryptRule({ steps: earlier } as unknown as Rule, text, shape) : text
    /** Letters that depend on the part nobody could work out become question marks. */
    const finish = (earlier: readonly RuleStep[], { text, other }: Solved) => {
        const read = undoEarlier(earlier, text)
        if (other === undefined) return read
        const again = undoEarlier(earlier, other)
        return Array.from(read, (letter, i) => (again[i] === letter ? letter : "?")).join("")
    }

    // Making a lens is costly, and the same one serves every later version.
    const lenses = new Map<string, { lens: Lens; question: string }>()
    const lensFor = (b: number, earlier: readonly RuleStep[], length: number) => {
        const made = lenses.get(`${b}:${length}`)
        if (made) return made
        const lens = lensAfter(earlier, length, shape)
        // Only worth writing out when there are other versions to compare it with.
        const question =
            inner > 1 ? `${earlier.reduce(shapeAfter, shape).words}|${lens.join()}` : ""
        const fresh = { lens, question }
        lenses.set(`${b}:${length}`, fresh)
        return fresh
    }

    let best: Attempt | undefined
    for (let a = 0; a < outer; a++) {
        const later = version(after, a)
        // Reordering earlier steps leave the expected letters alone, so many
        // versions ask the same question. Each is solved once.
        const asked = new Map<string, readonly Solved[]>()
        for (let b = 0; b < inner; b++) {
            const earlier = version(before, b)
            const middle = earlier.reduce(shapeAfter, shape)
            const rest = undoSteps(later, scrambled, middle)
            if (rest === undefined) continue
            const { lens, question } = lensFor(b, earlier, rest.length)
            const answers = asked.get(question) ?? solve(secret, rest, lens, era)
            asked.set(question, answers)
            for (const solved of answers) {
                const plaintext = finish(earlier, solved)
                const score = englishness(plaintext.replaceAll("?", ""))
                if (!best || score > best.score) {
                    best = { plaintext, score, rest, solved, later, earlier }
                }
            }
        }
    }
    if (!best) return
    const { rest, solved, later, earlier } = best
    let { plaintext } = best
    if (solved.period !== undefined) {
        const read = (text: string) => undoEarlier(earlier, text)
        plaintext = read(polish(rest, solved.period, solved.text, read))
    }
    return { plaintext, used: tell(later, solved.line, earlier), tried: outer * inner }
}
