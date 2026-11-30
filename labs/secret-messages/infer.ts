/**
 * The way in with no network: the learner scrambles the first few words by hand,
 * and the engine works out which rules would do exactly that.
 */
import { alphabet, letterIndex } from "./cipher"
import { inferAmounts } from "./infer-shift"
import type { Message } from "./message"
import { mergeReadings } from "./readings"
import { type Rule, ruleLimits } from "./rule"
import { createRule } from "./rule-create"
import { runRule, writeScrambled } from "./rule-run"
import { type Shape, shapeOf } from "./shape"

export type WorkedExample = { readonly given: string; readonly becomes: string }

export type Inference =
    | {
          readonly kind: "readings"
          readonly readings: readonly Rule[]
          /** Letters the example never showed, when the reading is a letter-by-letter table. */
          readonly unseen: readonly string[]
      }
    | { readonly kind: "needs-more"; readonly reason: string }
    | { readonly kind: "mismatch"; readonly reason: string }
    | { readonly kind: "no-pattern"; readonly reason: string }

const oneMoreWord = "Scramble one more word, so the pattern is clear."
/** Past this many letters, another word is unlikely to reveal a pattern we can express. */
const enough = 40

/** Ordinary sentence punctuation is noise. Digits and other marks are part of the answer. */
function symbolsIn(becomes: string, count: number): readonly string[] {
    const cleaned = becomes.replace(/[.,;:'"!?()’‘“”-]/g, " ").trim()
    if (!/[^A-Za-z\s]/u.test(cleaned)) return [...cleaned.replace(/\s/g, "").toUpperCase()]
    const parts = cleaned.toUpperCase().split(/\s+/)
    return parts.length === count ? parts : [...parts.join("")]
}

function reorderings(plain: string, scrambled: string, shape: Shape, context: number) {
    const steps: unknown[] = [
        { kind: "reverse", unit: "message" },
        { kind: "reverse", unit: "word" }
    ]
    const widest = Math.min(ruleLimits.columns.max, plain.length - 1)
    for (let columns = ruleLimits.columns.min; columns <= widest; columns++) {
        steps.push({ kind: "columns", columns })
    }
    return steps.flatMap((step) => {
        const made = createRule({ steps: [step] }, { letters: context })
        return made.kind === "valid" && runRule(made.rule, plain, shape) === scrambled
            ? [made.rule]
            : []
    })
}

/** A table fits when each letter always became the same thing. */
function tableStep(plain: string, symbols: readonly string[]) {
    const table = new Map<string, string>()
    for (const [i, letter] of [...plain].entries()) {
        const symbol = symbols[i] as string
        if ((table.get(letter) ?? symbol) !== symbol) return
        table.set(letter, symbol)
    }
    // Without repeated letters, any change at all would fit, so it proves nothing.
    if (plain.length - table.size < 2) return
    return { kind: "replace", table: [...table].map(([from, to]) => ({ from, to })) }
}

/** `given` is the opening words of the message, and `becomes` is the learner's version. */
export function inferFromExample(message: Message, given: string, becomes: string): Inference {
    const plain = given.replace(/[^a-zA-Z]/g, "").toUpperCase()
    const shape = shapeOf(given)
    const symbols = symbolsIn(becomes, plain.length)
    const scrambled = symbols.join("")
    if (symbols.length < plain.length) {
        return {
            kind: "mismatch",
            reason: `Your version is shorter: ${symbols.length} of ${plain.length} letters. Finish every word shown.`
        }
    }
    if (symbols.length > plain.length) {
        return {
            kind: "mismatch",
            reason: `Your version has ${symbols.length} letters, and these words have ${plain.length}.`
        }
    }
    if (plain.length < 4) return { kind: "needs-more", reason: oneMoreWord }
    if (scrambled === plain) {
        return { kind: "needs-more", reason: "Nothing has changed yet. Scramble the letters." }
    }
    const letters = message.letters.length
    const found = (rules: readonly Rule[], unseen: readonly string[] = []): Inference => ({
        kind: "readings",
        readings: mergeReadings(rules, message).map(({ rule }) => rule),
        unseen
    })
    const create = (steps: unknown[]) => {
        const made = createRule({ steps }, { letters })
        return made.kind === "valid" ? [made.rule] : []
    }

    if (symbols.every((symbol) => /^[A-Z]$/.test(symbol))) {
        const sorted = (text: string) => [...text].sort((a, b) => letterIndex(a) - letterIndex(b))
        if (sorted(plain).join("") === sorted(scrambled).join("")) {
            const moved = reorderings(plain, scrambled, shape, letters)
            if (moved.length > 0) return found(moved)
        }
        const rules = inferAmounts(plain, scrambled, shape).flatMap((amount) =>
            create([{ kind: "move", amount }])
        )
        if (rules.length > 0) return found(rules)
    }

    const table = tableStep(plain, symbols)
    const rules = table ? create([table]) : []
    const rule = rules[0]
    // The table must reproduce the example exactly as it would be written.
    if (
        rule &&
        writeScrambled(rule, runRule(rule, plain, shape)).replaceAll(" ", "") === scrambled
    ) {
        return found(
            rules,
            [...alphabet].filter((letter) => !plain.includes(letter))
        )
    }
    return plain.length < enough
        ? { kind: "needs-more", reason: oneMoreWord }
        : {
              kind: "no-pattern",
              reason: "I can’t find one pattern in your version. Check it, or describe it in words."
          }
}

function parseExample({ given, becomes }: WorkedExample) {
    const plain = given.replace(/[^a-zA-Z]/g, "").toUpperCase()
    const shape = shapeOf(given)
    const symbols = symbolsIn(becomes, plain.length)
    return { plain, shape, symbols, scrambled: symbols.join("") }
}

/** Infers rules matching up to four separate hand-worked examples together. */
export function inferFromExamples(message: Message, examples: readonly WorkedExample[]): Inference {
    const active = examples.filter(({ given, becomes }) => given.trim() && becomes.trim())
    if (active.length === 0) return { kind: "needs-more", reason: oneMoreWord }
    const only = active[0]
    if (active.length === 1 && only) {
        return inferFromExample(message, only.given, only.becomes)
    }

    const parsed = active.map(parseExample)
    for (const item of parsed) {
        if (item.symbols.length < item.plain.length) {
            return {
                kind: "mismatch",
                reason: `Your version is shorter: ${item.symbols.length} of ${item.plain.length} letters. Finish every word shown.`
            }
        }
        if (item.symbols.length > item.plain.length) {
            return {
                kind: "mismatch",
                reason: `Your version has ${item.symbols.length} letters, and these words have ${item.plain.length}.`
            }
        }
    }
    const totalPlain = parsed.map(({ plain }) => plain).join("")
    const totalScrambled = parsed.map(({ scrambled }) => scrambled).join("")
    if (totalPlain.length < 4) return { kind: "needs-more", reason: oneMoreWord }
    if (totalScrambled === totalPlain) {
        return { kind: "needs-more", reason: "Nothing has changed yet. Scramble the letters." }
    }

    const matchesAll = (rule: Rule) =>
        parsed.every(
            ({ plain, shape, scrambled }) =>
                writeScrambled(rule, runRule(rule, plain, shape)).replaceAll(" ", "") === scrambled
        )

    const letters = message.letters.length
    const allCandidates: Rule[] = []
    for (const item of parsed) {
        if (item.plain.length < 4) continue
        const single = inferFromExample(message, item.plain, item.scrambled)
        if (single.kind === "readings") allCandidates.push(...single.readings)
    }
    const surviving = mergeReadings(allCandidates.filter(matchesAll), message).map(
        ({ rule }) => rule
    )
    const nonTable = surviving.filter((rule) => rule.steps.every((step) => step.kind !== "replace"))
    if (nonTable.length > 0) return { kind: "readings", readings: nonTable, unseen: [] }

    const allSymbols = parsed.flatMap(({ symbols }) => symbols)
    const table = tableStep(totalPlain, allSymbols)
    const made = table ? createRule({ steps: [table] }, { letters }) : undefined
    if (made?.kind === "valid" && matchesAll(made.rule)) {
        return {
            kind: "readings",
            readings: [made.rule],
            unseen: [...alphabet].filter((letter) => !totalPlain.includes(letter))
        }
    }
    return totalPlain.length < enough
        ? { kind: "needs-more", reason: oneMoreWord }
        : {
              kind: "no-pattern",
              reason: "I can’t find one pattern across those examples. Check them, or describe it in words."
          }
}
