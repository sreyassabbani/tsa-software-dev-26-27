import type { AttackOutcome } from "../../engine/adversary"
import { type Recognition, recognize } from "../../engine/recognition"
import type { CompressionEvidence, CompressionInvention } from "./arsenal"
import { arsenal } from "./arsenal"
import { createInvention, families } from "./index"
import type { CodeTable } from "./sardinas-patterson"

export type CompressionOutcome = AttackOutcome<CompressionInvention, CompressionEvidence>
export type CompressionFound = Recognition<CompressionInvention>

export type Verdict =
    | { readonly kind: "invalid"; readonly reason: string }
    | {
          readonly kind: "judged"
          readonly invention: CompressionInvention
          readonly outcome: CompressionOutcome
          readonly found: CompressionFound
      }

/** One attack on a learner's table in a given era: the whole judgement, with no React in it. */
export function judge(table: CodeTable, era: number): Verdict {
    const made = createInvention(table)
    if (made.kind === "invalid") return made
    return {
        kind: "judged",
        invention: made.invention,
        outcome: arsenal.attack(made.invention, era),
        found: recognize(made.invention, families)
    }
}

/**
 * Whether the code has beaten every attack there is. Only then may the screen show
 * what history called it: a code that is readable but not shortest hasn't earned it,
 * and its predecessor's steps would hand over the fix.
 */
export function passedEveryAttack(outcome: CompressionOutcome): boolean {
    return outcome.kind === "survived" && outcome.nextThreat === undefined
}

/** The button that brings the next attack. Only a readable code is told to shorten. */
export function nextAttackLabel(invention: CompressionInvention): string {
    return invention.uniquelyDecodable
        ? "Now make it as short as possible"
        : "Wait for the next attack"
}

export function failureRows(
    evidence: CompressionEvidence
): readonly { readonly label: string; readonly value: string }[] {
    if (evidence.kind === "ambiguous") {
        return [
            { label: "Bits received", value: evidence.bits },
            { label: "Could be", value: evidence.firstMessage },
            { label: "Or", value: evidence.secondMessage }
        ]
    }
    return [
        { label: "Your code", value: `${evidence.yourBits} bits` },
        { label: "Shortest possible", value: `${evidence.optimalBits} bits` },
        { label: "Extra", value: `+${evidence.wastedBits} bits` }
    ]
}

export function failureExplanation(evidence: CompressionEvidence): string {
    if (evidence.kind === "ambiguous") {
        return `“${evidence.firstMessage}” and “${evidence.secondMessage}” both come out as ${evidence.bits}.`
    }
    return `Every message reads one way, but the passage still uses ${evidence.wastedBits} more bits than it has to.`
}
