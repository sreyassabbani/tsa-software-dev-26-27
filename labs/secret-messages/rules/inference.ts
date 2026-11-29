import { alphabetSize, letterIndex, wrap } from "../cipher"
import { describeRule } from "./description"
import { applyRuleToLetters } from "./interpreter"
import {
    createRuleProgram,
    type InvalidRuleInput,
    isRecord,
    ownValue,
    type RuleProgram,
    type RuleStep
} from "./program"
import { readRuleText, type UnsupportedRuleInput } from "./text"

export const exampleLimit = 4
export const exampleLetterLimit = 128

export type RuleExample = { readonly original: string; readonly scrambled: string }
export type RuleCandidate = {
    readonly program: RuleProgram
    readonly descriptions: readonly string[]
    readonly outputs: readonly string[]
}

export type RuleInferenceResult =
    | { readonly kind: "inferred"; readonly candidate: RuleCandidate }
    | {
          readonly kind: "ambiguous"
          readonly candidates: readonly [RuleCandidate, RuleCandidate, ...RuleCandidate[]]
          readonly reason: string
      }
    | InvalidRuleInput
    | UnsupportedRuleInput

type Examples = readonly [RuleExample, ...RuleExample[]]
type ExampleResult = { readonly kind: "examples"; readonly examples: Examples }

function readExamples(input: unknown): ExampleResult | InvalidRuleInput | UnsupportedRuleInput {
    try {
        if (!Array.isArray(input)) return { kind: "invalid", reason: "Give a scrambled example." }
        const count = ownValue(input, "length")
        if (
            typeof count !== "number" ||
            !Number.isInteger(count) ||
            count < 1 ||
            count > exampleLimit
        ) {
            return { kind: "invalid", reason: `Give between 1 and ${exampleLimit} examples.` }
        }

        const examples: RuleExample[] = []
        for (let i = 0; i < count; i++) {
            const example = ownValue(input, i)
            if (!isRecord(example)) {
                return {
                    kind: "invalid",
                    reason: "Each example needs original and scrambled letters."
                }
            }

            const original = readRuleText(ownValue(example, "original"), exampleLetterLimit)
            if (original.kind !== "letters") return original
            const scrambled = readRuleText(ownValue(example, "scrambled"), exampleLetterLimit)
            if (scrambled.kind !== "letters") return scrambled
            if (original.letters.length < 2) {
                return { kind: "invalid", reason: "Use at least two original letters per example." }
            }
            if (original.letters.length !== scrambled.letters.length) {
                return {
                    kind: "unsupported",
                    reason: "Give one scrambled letter for each original letter."
                }
            }
            examples.push({ original: original.letters, scrambled: scrambled.letters })
        }

        const [first, ...rest] = examples
        if (first) return { kind: "examples", examples: [first, ...rest] }
        return { kind: "invalid", reason: "Give a scrambled example." }
    } catch {
        return { kind: "invalid", reason: "The examples could not be read." }
    }
}

function candidateFor(step: RuleStep, examples: Examples): RuleCandidate | undefined {
    const result = createRuleProgram([step])
    if (result.kind === "invalid") throw new Error("An inferred step must be a valid rule.")

    const outputs: string[] = []
    for (const { original, scrambled } of examples) {
        const applied = applyRuleToLetters(result.program, original)
        if (applied.kind !== "applied" || applied.output !== scrambled) return undefined
        outputs.push(applied.output)
    }
    return Object.freeze({
        program: result.program,
        descriptions: describeRule(result.program),
        outputs: Object.freeze(outputs)
    })
}

function matchingTable(examples: Examples): RuleStep | undefined {
    const mapping = Array<string>(alphabetSize).fill("?")
    for (const { original, scrambled } of examples) {
        for (let i = 0; i < original.length; i++) {
            const index = letterIndex(original.charAt(i))
            const output = scrambled.charAt(i)
            if (mapping[index] !== "?" && mapping[index] !== output) return undefined
            mapping[index] = output
        }
    }
    return { kind: "substitution", mapping: mapping.join("") }
}

export function inferRules(input: unknown): RuleInferenceResult {
    const parsed = readExamples(input)
    if (parsed.kind !== "examples") return parsed
    const { examples } = parsed
    const { original, scrambled } = examples[0]

    // Two positions determine the only constant or steadily changing move that could fit.
    const firstMove = wrap(letterIndex(scrambled.charAt(0)) - letterIndex(original.charAt(0)))
    const secondMove = wrap(letterIndex(scrambled.charAt(1)) - letterIndex(original.charAt(1)))
    const pattern: RuleStep =
        firstMove === secondMove
            ? { kind: "shift", by: firstMove }
            : {
                  kind: "progressive-shift",
                  start: firstMove,
                  increment: wrap(secondMove - firstMove)
              }
    const move = candidateFor(pattern, examples)
    const reverse = candidateFor({ kind: "reverse" }, examples)
    if (move && reverse) {
        return {
            kind: "ambiguous",
            candidates: [move, reverse],
            reason: "Both rules reproduce your example. Try another example to tell them apart."
        }
    }

    const predictive = move ?? reverse
    if (predictive) return { kind: "inferred", candidate: predictive }

    // A table is a record of what was shown, so use it after the predictive checks.
    const table = matchingTable(examples)
    const candidate = table && candidateFor(table, examples)
    return candidate
        ? { kind: "inferred", candidate }
        : {
              kind: "unsupported",
              reason: "The rules this screen can check do not match every example."
          }
}
