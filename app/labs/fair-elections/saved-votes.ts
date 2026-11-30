import {
    arsenal,
    createInvention,
    dinnerObjection,
    type ParadoxEvidence,
    type VotingRule
} from "@/labs/fair-elections"
import { type Check, checkFromObjection, runChecks } from "@/labs/fair-elections/checks"

export type SavedVote = { readonly check: Check; readonly baseline: VotingRule }

export const checkKey = (check: Check) => JSON.stringify(check)

export function findObjection(
    rule: VotingRule,
    seen: readonly Check[]
): ParadoxEvidence | undefined {
    return tryDinnerGroups(rule, seen).objection
}

export function tryDinnerGroups(rule: VotingRule, seen: readonly Check[]) {
    const invention = createInvention(rule)
    const keys = new Set(seen.map(checkKey))
    let objection: ParadoxEvidence | undefined
    let held = true
    for (const technique of arsenal.techniques) {
        const attempt = technique.attempt(invention)
        if (attempt.kind !== "broke") continue
        held = false
        const { evidence } = dinnerObjection(attempt.evidence)
        if (!objection && !keys.has(checkKey(checkFromObjection(evidence)))) objection = evidence
    }
    return { objection, held }
}

/** Recreate the same votes from the rules that brought them up, including each original pick. */
export function restoreVotes(rules: readonly VotingRule[]): readonly SavedVote[] {
    const votes: SavedVote[] = []
    for (const baseline of rules) {
        const objection = findObjection(
            baseline,
            votes.map(({ check }) => check)
        )
        if (objection) votes.push({ baseline, check: checkFromObjection(objection) })
    }
    return votes
}

export function compareVote(rule: VotingRule, { check, baseline }: SavedVote) {
    const [before] = runChecks(baseline, [check])
    const [now] = runChecks(rule, [check])
    if (!before || !now) throw new Error("expected one result for each rule")
    return { before, now }
}
