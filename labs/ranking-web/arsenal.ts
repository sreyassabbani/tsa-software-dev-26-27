/**
 * Snag's attacks on a ranking rule. Each ranks a small hand-built web made to be
 * gamed (fake pages all pointing at one target, or two pages that only link to each
 * other) and wins if a planted page comes out on top. Fixed webs mean the break is
 * the same every time and can be drawn on screen.
 */
import { createArsenal, type Technique } from "../../engine/adversary"
import { sampleWeb, spamRingWeb, trapWeb, type WebGraph, type WebPage } from "./graph"
import { brinPage } from "./history"
import { type RankedPage, type RankRule, rankPages } from "./rule"

export type RankInvention = {
    readonly rule: RankRule
    readonly sampleRanking: readonly RankedPage[]
}

export type RankEvidence = {
    readonly kind: "spam-ring" | "closed-loop"
    readonly graph: WebGraph
    readonly ranking: readonly RankedPage[]
    readonly winner: WebPage
}

const spamRingAttack: Technique<RankInvention, RankEvidence> = {
    ...brinPage,
    id: "spam-ring",
    name: "A ring of fake pages",
    attempt({ rule }) {
        const ranking = rankPages(spamRingWeb, rule)
        const top = ranking[0]?.page
        if (top && spamRingWeb.spamPages.includes(top)) {
            return {
                kind: "broke",
                evidence: { kind: "spam-ring", graph: spamRingWeb, ranking, winner: top }
            }
        }
        return { kind: "held" }
    }
}

const closedLoopAttack: Technique<RankInvention, RankEvidence> = {
    ...brinPage,
    id: "closed-loop",
    name: "A two-page dead-end loop",
    attempt({ rule }) {
        const ranking = rankPages(trapWeb, rule)
        const top = ranking[0]?.page
        if (top && trapWeb.spamPages.includes(top)) {
            return {
                kind: "broke",
                evidence: { kind: "closed-loop", graph: trapWeb, ranking, winner: top }
            }
        }
        return { kind: "held" }
    }
}

export const arsenal = createArsenal<RankInvention, RankEvidence>([
    spamRingAttack,
    closedLoopAttack
])

export function createInvention(rule: RankRule): RankInvention {
    return { rule, sampleRanking: rankPages(sampleWeb, rule) }
}
