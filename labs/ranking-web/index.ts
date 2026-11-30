/**
 * The ranking-web lab's public surface: its exports, the historical families a rule
 * is recognised as, and the numbers shown about it. The families read the learner's
 * two choices directly, and each rule matches exactly one.
 */
import type { Measurement } from "../../engine/lab"
import type { Family } from "../../engine/recognition"
import type { RankInvention } from "./arsenal"
import type { RankFamilyId } from "./beats"
import { sampleWeb } from "./graph"
import { brinPage } from "./history"

export { arsenal, createInvention, type RankEvidence, type RankInvention } from "./arsenal"
export { cruxFor, followUpCase, open, type RankFamilyId, revealFor } from "./beats"
export { sampleWeb, spamRingWeb, trapWeb, type WebGraph, type WebPage } from "./graph"
export { brinPage } from "./history"
export {
    createRankRule,
    describeRankRule,
    type LinkWeight,
    type RankedPage,
    type RankRule,
    rankPages
} from "./rule"

export const firstEra = brinPage.year

type RankFamily = Family<RankInvention> & {
    readonly id: RankFamilyId
    readonly source: string
}

export const families = [
    {
        id: "weighted-jump",
        name: "PageRank",
        by: brinPage.by,
        year: brinPage.year,
        source: brinPage.source,
        matches: ({ rule }) => rule.linkWeight === "split-sender" && rule.randomJump
    },
    {
        id: "weighted-trapped",
        name: "Undamped link flow",
        by: brinPage.by,
        year: brinPage.year,
        source: brinPage.source,
        matches: ({ rule }) => rule.linkWeight === "split-sender" && !rule.randomJump
    },
    {
        id: "in-degree",
        name: "In-degree link count",
        by: "Raw link counting",
        year: brinPage.year,
        source: brinPage.source,
        matches: ({ rule }) => rule.linkWeight === "each-link-one"
    }
] as const satisfies readonly RankFamily[]

export function measure({ sampleRanking }: RankInvention): readonly Measurement[] {
    // Where the trusted page lands is the honest test of a ranking, so it is measured directly.
    const libraryRank = sampleRanking.findIndex(({ page }) => page === sampleWeb.trustedTop) + 1
    return [
        {
            id: "top-score",
            label: `Top page (${sampleRanking[0]?.page ?? ""})`,
            value: sampleRanking[0]?.score ?? 0,
            unit: "",
            better: "higher"
        },
        {
            id: "library-rank",
            label: "Library position",
            value: libraryRank,
            unit: "",
            better: "lower"
        }
    ]
}
