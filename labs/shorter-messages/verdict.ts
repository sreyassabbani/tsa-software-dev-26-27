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

/** Says what the button does: the same table meets the next attack, with no chance to edit. */
export function nextAttackLabel(next: { readonly year: number }): string {
    return `Send it to the next attack (${next.year})`
}

/** The attacks known in an era, as the adversary line says them. */
export const knowsAt = (era: number) =>
    arsenal
        .knownAt(era)
        .map((t) => t.name.toLowerCase())
        .join(" and ")

/** What was actually tried on a code that survived, so a repeat screen never implies a new test. */
export function survivalNote(
    invention: CompressionInvention,
    outcome: Extract<CompressionOutcome, { kind: "survived" }>,
    era: number
): string {
    if (outcome.tried.length === 0) {
        return `No attack had been published by ${era}, so nothing was tried on your code.`
    }
    const checked = outcome.tried.map((t) => t.name.toLowerCase()).join(" and ")
    const passed = `Tried on your code: ${checked}. It passed.`
    if (invention.uniquelyDecodable) {
        return outcome.nextThreat
            ? `${passed} Another attack is still to come.`
            : `Tried on your code: ${checked}. It passed every one.`
    }
    return `${passed} No one has a test for mixed-up messages yet.`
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
