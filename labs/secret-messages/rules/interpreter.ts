import { alphabet, letterIndex, wrap } from "../cipher"
import type { InvalidRuleInput, RuleProgram } from "./program"
import { readRuleText, type UnsupportedRuleInput } from "./text"

export type IncompleteRule = {
    readonly kind: "incomplete"
    readonly letter: string
    readonly stepIndex: number
    readonly reason: string
}

export type RuleApplied = { readonly kind: "applied"; readonly output: string }
export type RuleRunResult = RuleApplied | IncompleteRule | InvalidRuleInput | UnsupportedRuleInput

export function missingReplacement(letter: string, stepIndex: number): IncompleteRule {
    return { kind: "incomplete", letter, stepIndex, reason: `What should ${letter} become?` }
}

function move(letter: string, amount: number): string {
    return alphabet.charAt(wrap(letterIndex(letter) + amount))
}

export function applyRuleToLetters(
    program: RuleProgram,
    letters: string
): RuleApplied | IncompleteRule {
    let current = letters
    for (const [stepIndex, step] of program.steps.entries()) {
        if (step.kind === "reverse") {
            current = [...current].reverse().join("")
            continue
        }

        let transformed = ""
        for (let i = 0; i < current.length; i++) {
            const letter = current.charAt(i)
            switch (step.kind) {
                case "shift":
                    transformed += move(letter, step.by)
                    break
                case "progressive-shift":
                    transformed += move(letter, step.start + i * step.increment)
                    break
                case "substitution": {
                    const replacement = step.mapping.charAt(letterIndex(letter))
                    if (replacement === "?") return missingReplacement(letter, stepIndex)
                    transformed += replacement
                    break
                }
            }
        }
        current = transformed
    }
    return { kind: "applied", output: current }
}

export function runRule(program: RuleProgram, input: unknown): RuleRunResult {
    const result = readRuleText(input)
    return result.kind === "letters" ? applyRuleToLetters(program, result.letters) : result
}
