import type { BlockSpec, Measurement } from "../../engine/lab"
import { compareBehavior, type Family } from "../../engine/recognition"
import { arsenal, type ElectionInvention } from "./arsenal"
import type { ElectionFamilyId } from "./beats"
import { BURLINGTON_2009_TOTAL_BALLOTS, BURLINGTON_FINALISTS } from "./burlington"
import { arrow, borda, burlingtonSource, condorcet } from "./history"
import { type Election, evaluateRule, type VotingRule } from "./rules"

export { arsenal, type ElectionInvention, type ParadoxEvidence } from "./arsenal"
export { cruxFor, type ElectionFamilyId, open, revealFor } from "./beats"
export {
    BURLINGTON_2009_OFFICIAL,
    BURLINGTON_2009_TOTAL_BALLOTS,
    BURLINGTON_FINALISTS
} from "./burlington"
export { arrow, borda, burlingtonSource, condorcet } from "./history"
export {
    type BallotGroup,
    condorcetWinner,
    type Election,
    evaluateRule,
    pairwiseMatrix,
    type RuleEvaluation,
    type VotingRule,
    withoutCandidate
} from "./rules"

export const firstEra = condorcet.year

export const blocks = [
    {
        id: "plurality",
        name: "Most 1st-place votes",
        summary: "Count only each voter’s top choice."
    },
    {
        id: "borda",
        name: "Points per place",
        summary: "Give points for 1st, 2nd and 3rd place. You choose how many."
    },
    {
        id: "irv",
        name: "Drop last place, recount",
        summary:
            "Remove whoever has the fewest 1st choices. Their ballots go to each voter’s next choice. Repeat."
    },
    {
        id: "condorcet",
        name: "Head-to-head matchups",
        summary:
            "Pit every pair of candidates against each other. Whoever wins the most matchups wins."
    },
    {
        id: "approval",
        name: "Approve top two",
        summary: "Each voter gives one vote to their 1st choice and one to their 2nd."
    }
] as const satisfies readonly (BlockSpec & { id: VotingRule["kind"] })[]

export function createInvention(rule: VotingRule): ElectionInvention {
    return {
        rule,
        burlingtonWinner: evaluateRule(BURLINGTON_FINALISTS, rule).winner
    }
}

/** Diagnostic elections used by `compareBehavior` so weighted rules are recognized by behavior. */
const PROBE_ELECTIONS: readonly Election[] = [
    BURLINGTON_FINALISTS,
    {
        candidates: ["A", "B", "C"],
        groups: [
            { ranking: ["A", "B", "C"], count: 3 },
            { ranking: ["B", "C", "A"], count: 2 }
        ]
    },
    {
        candidates: ["A", "B", "C"],
        groups: [
            { ranking: ["A", "B", "C"], count: 4 },
            { ranking: ["B", "C", "A"], count: 3 },
            { ranking: ["C", "B", "A"], count: 2 }
        ]
    },
    {
        candidates: ["A", "B", "C"],
        groups: [
            { ranking: ["A", "B", "C"], count: 4 },
            { ranking: ["C", "B", "A"], count: 3 },
            { ranking: ["B", "C", "A"], count: 2 }
        ]
    },
    {
        candidates: ["A", "B", "C"],
        groups: [
            { ranking: ["A", "B", "C"], count: 5 },
            { ranking: ["B", "C", "A"], count: 4 },
            { ranking: ["C", "B", "A"], count: 2 }
        ]
    }
]

function behavesLike(ours: VotingRule, reference: VotingRule): boolean {
    const cmp = compareBehavior(
        (e) => evaluateRule(e, ours).winner,
        (e) => evaluateRule(e, reference).winner,
        PROBE_ELECTIONS
    )
    return cmp.kind === "identical"
}

type ElectionFamily = Family<ElectionInvention> & {
    readonly id: ElectionFamilyId
    readonly source: string
}

export const families = [
    {
        id: "plurality",
        name: "Plurality voting",
        by: "First-past-the-post",
        year: 1700,
        source: burlingtonSource.source,
        matches: (inv) => behavesLike(inv.rule, { kind: "plurality" })
    },
    {
        id: "condorcet",
        name: "Head-to-head voting",
        by: condorcet.by,
        year: condorcet.year,
        source: condorcet.source,
        matches: (inv) => behavesLike(inv.rule, { kind: "condorcet" })
    },
    {
        id: "irv",
        name: "Instant-runoff voting",
        by: "William Ware (1871) / RCV",
        year: 1871,
        source: burlingtonSource.source,
        matches: (inv) => behavesLike(inv.rule, { kind: "irv" })
    },
    {
        id: "borda",
        name: "Borda count",
        by: borda.by,
        year: borda.year,
        source: borda.source,
        matches: (inv) => behavesLike(inv.rule, { kind: "borda", weights: [2, 1, 0] })
    },
    {
        id: "approval",
        name: "Approval voting",
        by: "Brams & Fishburn",
        year: 1978,
        source: arrow.source,
        matches: (inv) => behavesLike(inv.rule, { kind: "approval", topK: 2 })
    }
] as const satisfies readonly ElectionFamily[]

export function measure(invention: ElectionInvention): readonly Measurement[] {
    const passes1785 = arsenal.attack(invention, 1785).kind === "survived" ? 1 : 0
    return [
        {
            id: "burlington-ballots",
            label: "Burlington 2009",
            value: BURLINGTON_2009_TOTAL_BALLOTS,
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
