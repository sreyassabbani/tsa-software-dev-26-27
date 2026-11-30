import type { Measurement } from "../../engine/lab"
import { arsenal, type ElectionInvention } from "./arsenal"
import { BURLINGTON_FINALISTS, BURLINGTON_FINALISTS_BALLOTS } from "./burlington"
import { evaluateRule } from "./evaluate"
import { condorcet } from "./history"
import type { VotingRule } from "./rule"

export { arsenal, type ElectionInvention, type ParadoxEvidence } from "./arsenal"
export {
    type BallotGroup,
    condorcetWinner,
    type Election,
    pairwiseMatrix,
    withoutCandidate
} from "./ballots"
export { cruxFor, open, revealFor } from "./beats"
export {
    BURLINGTON_2009_OFFICIAL,
    BURLINGTON_2009_TOTAL_BALLOTS,
    BURLINGTON_FINALISTS,
    BURLINGTON_FINALISTS_BALLOTS
} from "./burlington"
export { type Check, type CheckResult, checkFromObjection, runChecks } from "./checks"
export { CY_YOUNG_2016, cyYoung2016Writers } from "./cy-young-2016"
export { describeVotingRule, placeName } from "./describe"
export { type DetailKey, detailKeys, detailQuestions } from "./details"
export { dinnerObjection } from "./dinner-objection"
export {
    authoringOptions,
    buildDraft,
    type Draft,
    type DraftPart,
    type DraftResult,
    draftOptions,
    emptyDraft,
    newPart
} from "./draft"
export { BURLINGTON_ELECTION_NAME } from "./elections"
export { type Evaluation, evaluateRule, type Measure, type Round } from "./evaluate"
export { type ElectionFamilyId, families } from "./families"
export {
    arrow,
    borda,
    bramsFishburn,
    burlingtonSource,
    condorcet,
    coombs,
    cyYoung2016Source,
    ware,
    westminster
} from "./history"
export { knownRules } from "./known-rules"
export { behaviorKey, mergeVotingReadings, type VotingReading, whereTheySplit } from "./readings"
export { rehearsedDetailAnswers } from "./rehearsed"
export type { Count, DirectCount, Removal, TieBreak, VotingRule } from "./rule"
export { tieBreaks } from "./rule"
export { createVotingRule, type RuleResult } from "./rule-create"
export { votingRuleJsonSchema } from "./rule-schema"

export const firstEra = condorcet.year

export function createInvention(rule: VotingRule): ElectionInvention {
    return {
        rule,
        burlingtonWinner: evaluateRule(BURLINGTON_FINALISTS, rule).winner
    }
}

export function measure(invention: ElectionInvention): readonly Measurement[] {
    const passes1785 = arsenal.attack(invention, 1785).kind === "survived" ? 1 : 0
    return [
        {
            id: "burlington-ballots",
            label: "Burlington 2009, reconstructed finalists",
            value: BURLINGTON_FINALISTS_BALLOTS,
            unit: "ballots",
            better: "higher"
        },
        {
            id: "condorcet-check",
            label: "Picks whoever beats everyone",
            value: passes1785,
            unit: passes1785 ? "yes" : "no",
            better: "higher"
        }
    ]
}
