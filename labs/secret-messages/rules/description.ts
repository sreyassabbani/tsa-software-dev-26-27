import { alphabet } from "../cipher"
import type { RuleProgram, RuleStep } from "./program"

function describeStep(step: RuleStep): string {
    switch (step.kind) {
        case "shift": {
            if (step.by === 0) return "Leave every letter where it is."
            const distance = Math.min(step.by, alphabet.length - step.by)
            const direction = step.by === distance ? "forward" : "backward"
            const unit = distance === 1 ? "place" : "places"
            return `Move every letter ${direction} ${distance} ${unit}, wrapping around the alphabet.`
        }
        case "progressive-shift":
            return `Start with a forward move of ${step.start}. Add ${step.increment} to the move for each next letter. Wrap around the alphabet.`
        case "reverse":
            return "Write the letters in reverse order."
        case "substitution": {
            const pairs = [...step.mapping].flatMap((output, i) =>
                output === "?" ? [] : [`${alphabet.charAt(i)} → ${output}`]
            )
            const unfinished =
                pairs.length < alphabet.length ? " Other letters still need a replacement." : ""
            return `Replace each letter using these pairs (${pairs.join(", ")}).${unfinished}`
        }
    }
}

export function describeRule(program: RuleProgram): readonly string[] {
    return Object.freeze(program.steps.map(describeStep))
}
