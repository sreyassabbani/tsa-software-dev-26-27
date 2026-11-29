/** Recognition: a rule is a historical method when it picks the same winners. */
import { compareBehavior, type Family } from "../../engine/recognition"
import type { ElectionInvention } from "./arsenal"
import type { Election } from "./ballots"
import { lettered } from "./elections"
import { evaluateRule } from "./evaluate"
import { arrow, borda, burlingtonSource, condorcet, coombs } from "./history"
import { knownRules } from "./known-rules"
import type { VotingRule } from "./rule"

export type ElectionFamilyId = keyof typeof knownRules

/**
 * None of these ties under any listed method, so a learner's choice of tie-break
 * never hides which method they built. All but the last use complete ballots,
 * where giving 3, 2, 1 points is the same as giving 2, 1, 0.
 */
export const recognitionElections: readonly Election[] = [
    lettered([
        ["ABC", 3],
        ["BCA", 2]
    ]),
    lettered([
        ["ABC", 4],
        ["BCA", 3],
        ["CBA", 2]
    ]),
    lettered([
        ["ABC", 4],
        ["CBA", 3],
        ["BCA", 2]
    ]),
    lettered([
        ["ABC", 5],
        ["BCA", 4],
        ["CBA", 2]
    ]),
    lettered([
        ["BAC", 5],
        ["CAB", 4],
        ["ABC", 2],
        ["CBA", 2]
    ]),
    lettered([
        ["BAC", 5],
        ["ACB", 1],
        ["CAB", 2],
        ["CBA", 4]
    ]),
    lettered([
        ["ABC", 4],
        ["CAB", 2],
        ["BAC", 2],
        ["BCA", 4]
    ]),
    // 5, 4, 0 points leans on 1st choices; "top two" doesn't.
    lettered([
        ["BAC", 9],
        ["CAB", 1]
    ]),
    // With four candidates, "top two" and "fewest last places" finally disagree.
    {
        candidates: ["A", "B", "C", "D"],
        groups: [
            { ranking: ["A", "B", "C", "D"], count: 5 },
            { ranking: ["A", "C", "B", "D"], count: 1 },
            { ranking: ["D", "C", "B", "A"], count: 3 },
            { ranking: ["A", "B", "D", "C"], count: 1 }
        ]
    }
]

function behavesLike(ours: VotingRule, reference: VotingRule): boolean {
    const comparison = compareBehavior(
        (election) => evaluateRule(election, ours).winner,
        (election) => evaluateRule(election, reference).winner,
        recognitionElections
    )
    return comparison.kind === "identical"
}

type ElectionFamily = Family<ElectionInvention> & {
    readonly id: ElectionFamilyId
    readonly source: string
}

function family(
    id: ElectionFamilyId,
    facts: Pick<ElectionFamily, "name" | "by" | "year" | "source">
): ElectionFamily {
    return { id, ...facts, matches: (inv) => behavesLike(inv.rule, knownRules[id]) }
}

export const families: readonly ElectionFamily[] = [
    family("plurality", {
        name: "Plurality voting",
        by: "First-past-the-post",
        year: 1700,
        source: burlingtonSource.source
    }),
    family("condorcet", { name: "Head-to-head voting", ...condorcet }),
    family("irv", {
        name: "Instant-runoff voting",
        by: "William Ware (1871) / RCV",
        year: 1871,
        source: burlingtonSource.source
    }),
    family("coombs", { name: "Coombs’s method", ...coombs }),
    family("borda", { name: "Borda count", ...borda }),
    family("approval", {
        name: "Approval voting",
        by: "Brams & Fishburn",
        year: 1978,
        source: arrow.source
    })
]
