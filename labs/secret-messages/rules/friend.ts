import { alphabet, alphabetSize, type CipherStep, letterIndex } from "../cipher"
import { applyRuleToLetters, type IncompleteRule, missingReplacement } from "./interpreter"
import {
    createRuleProgram,
    type InvalidRuleInput,
    type RuleProgram,
    type RuleStep
} from "./program"
import { readRuleText, type UnsupportedRuleInput } from "./text"

export type RuleCollision = {
    readonly kind: "collision"
    readonly inputLetters: readonly [string, string]
    readonly outputLetter: string
    readonly stepIndex: number
    readonly reason: string
}

type ReversibleRule = { readonly kind: "reversible"; readonly undo: RuleProgram }
export type RuleInversion = ReversibleRule | RuleCollision | IncompleteRule
export type FriendCheckResult =
    | (ReversibleRule & { readonly output: string; readonly restored: string })
    | RuleCollision
    | IncompleteRule
    | InvalidRuleInput
    | UnsupportedRuleInput

function invertTable(
    mapping: string,
    stepIndex: number
): RuleStep | RuleCollision | IncompleteRule {
    const inverse = Array<string>(alphabetSize).fill("")
    let unknown = ""
    for (const [index, output] of [...mapping].entries()) {
        const input = alphabet.charAt(index)
        if (output === "?") {
            unknown ||= input
            continue
        }

        const outputIndex = letterIndex(output)
        const previous = inverse[outputIndex]
        if (previous) {
            return {
                kind: "collision",
                inputLetters: [previous, input],
                outputLetter: output,
                stepIndex,
                reason: `${output} could have been ${previous} or ${input}.`
            }
        }
        inverse[outputIndex] = input
    }
    return unknown
        ? missingReplacement(unknown, stepIndex)
        : { kind: "substitution", mapping: inverse.join("") }
}

export function invertRule(program: RuleProgram): RuleInversion {
    const steps: RuleStep[] = []
    // The earlier steps must be invertible for a later collision to apply to any input.
    for (const [stepIndex, step] of program.steps.entries()) {
        switch (step.kind) {
            case "shift":
                steps.push({ kind: "shift", by: -step.by })
                break
            case "progressive-shift":
                steps.push({
                    kind: "progressive-shift",
                    start: -step.start,
                    increment: -step.increment
                })
                break
            case "reverse":
                steps.push(step)
                break
            case "substitution": {
                const inverse = invertTable(step.mapping, stepIndex)
                if (inverse.kind === "collision" || inverse.kind === "incomplete") return inverse
                steps.push(inverse)
                break
            }
        }
    }

    const result = createRuleProgram(steps.reverse())
    if (result.kind === "invalid") throw new Error("A derived inverse must be a valid rule.")
    return { kind: "reversible", undo: result.program }
}

export function checkFriend(program: RuleProgram, input: unknown): FriendCheckResult {
    const text = readRuleText(input)
    if (text.kind !== "letters") return text
    const reversed = invertRule(program)
    if (reversed.kind !== "reversible") return reversed

    const scrambled = applyRuleToLetters(program, text.letters)
    if (scrambled.kind !== "applied") return scrambled
    const restored = applyRuleToLetters(reversed.undo, scrambled.output)
    if (restored.kind !== "applied") return restored
    if (restored.output !== text.letters) {
        return {
            kind: "invalid",
            reason: "Your friend could not get back to the original letters."
        }
    }
    return { ...reversed, output: scrambled.output, restored: restored.output }
}

export function toCipherSteps(program: RuleProgram): readonly CipherStep[] | undefined {
    const steps: CipherStep[] = []
    for (const [stepIndex, step] of program.steps.entries()) {
        if (step.kind === "shift") {
            steps.push(step)
        } else if (
            step.kind === "substitution" &&
            invertTable(step.mapping, stepIndex).kind === "substitution"
        ) {
            steps.push(step)
        } else {
            return undefined
        }
    }
    return Object.freeze(steps)
}
