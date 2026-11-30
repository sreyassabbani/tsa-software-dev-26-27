import type { ParadoxEvidence } from "./arsenal"
import { condorcetWinner, type Election, withoutCandidate } from "./ballots"
import { type Evaluation, evaluateRule } from "./evaluate"
import type { VotingRule } from "./rule"

/** Keep the actual objection, not the rule that first failed it. */
export type Check =
    | { readonly kind: "condorcet-failure"; readonly election: Election }
    | { readonly kind: "spoiler"; readonly election: Election; readonly droppedLoser: string }

export function checkFromObjection(objection: ParadoxEvidence): Check {
    if (objection.kind === "spoiler") {
        return {
            kind: objection.kind,
            election: objection.election,
            droppedLoser: objection.droppedLoser
        }
    }
    return { kind: objection.kind, election: objection.election }
}

export type CheckResult =
    | {
          readonly kind: "condorcet-failure"
          readonly check: Extract<Check, { kind: "condorcet-failure" }>
          readonly passed: boolean
          readonly result: Evaluation
          readonly expectedWinner: string | undefined
      }
    | {
          readonly kind: "spoiler"
          readonly check: Extract<Check, { kind: "spoiler" }>
          readonly passed: boolean
          readonly result: Evaluation
          readonly withoutLoser: Evaluation | undefined
      }

export function runChecks(rule: VotingRule, checks: readonly Check[]): readonly CheckResult[] {
    return checks.map((check): CheckResult => {
        const result = evaluateRule(check.election, rule)
        if (check.kind === "condorcet-failure") {
            const expectedWinner = condorcetWinner(check.election)
            return {
                kind: check.kind,
                check,
                result,
                expectedWinner,
                passed: expectedWinner === undefined || result.winner === expectedWinner
            }
        }
        // The objection only applies while the removed candidate actually loses.
        const withoutLoser =
            result.winner === check.droppedLoser
                ? undefined
                : evaluateRule(withoutCandidate(check.election, check.droppedLoser), rule)
        return {
            kind: check.kind,
            check,
            result,
            withoutLoser,
            passed: withoutLoser === undefined || result.winner === withoutLoser.winner
        }
    })
}
