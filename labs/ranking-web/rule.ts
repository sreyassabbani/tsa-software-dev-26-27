/**
 * A ranking rule as plain data (what a link is worth, and whether a reader can jump
 * anywhere), and the scoring that runs it on a web of pages. Ties break by page name,
 * so the same rule always gives the same order.
 */
import type { WebGraph, WebPage } from "./graph"

export type LinkWeight = "each-link-one" | "split-sender"

export type RankRule = {
    readonly linkWeight: LinkWeight
    readonly randomJump: boolean
}

export type RankRuleValidation =
    | { readonly kind: "valid"; readonly rule: RankRule }
    | { readonly kind: "invalid"; readonly reason: string }

/** The only way to get a RankRule: anything else comes back with a reason the learner can read. */
export function createRankRule(input: unknown): RankRuleValidation {
    if (typeof input !== "object" || input === null) {
        return { kind: "invalid", reason: "Choose how links count and whether a reader can jump." }
    }
    const { linkWeight, randomJump } = input as Partial<RankRule>
    if (linkWeight !== "each-link-one" && linkWeight !== "split-sender") {
        return { kind: "invalid", reason: "Choose what each link counts for." }
    }
    if (typeof randomJump !== "boolean") {
        return { kind: "invalid", reason: "Choose whether a reader can jump to any page." }
    }
    return { kind: "valid", rule: { linkWeight, randomJump } }
}

export type RankedPage = {
    readonly page: WebPage
    readonly score: number
}

// 0.85 is the value Brin and Page used. A fixed number of rounds, rather than
// stopping when scores settle, means every run does exactly the same work.
const damping = 0.85
const iterations = 40

export function rankPages(graph: WebGraph, rule: RankRule): readonly RankedPage[] {
    const n = graph.pages.length
    if (rule.linkWeight === "each-link-one") {
        const counts = new Map<WebPage, number>(graph.pages.map((p) => [p, 0]))
        for (const from of graph.pages) {
            for (const to of graph.links[from] ?? []) {
                counts.set(to, (counts.get(to) ?? 0) + 1)
            }
        }
        return graph.pages
            .map((page) => ({ page, score: counts.get(page) ?? 0 }))
            .sort((a, b) => b.score - a.score || a.page.localeCompare(b.page))
    }

    let scores = new Map<WebPage, number>(graph.pages.map((p) => [p, 1 / n]))
    for (let step = 0; step < iterations; step++) {
        const next = new Map<WebPage, number>(
            graph.pages.map((p) => [p, rule.randomJump ? (1 - damping) / n : 0])
        )
        const factor = rule.randomJump ? damping : 1
        for (const from of graph.pages) {
            const out = graph.links[from] ?? []
            const share = (scores.get(from) ?? 0) * factor
            // A page with no links out hands its score to every page, so none leaks away.
            if (out.length === 0) {
                for (const p of graph.pages) next.set(p, (next.get(p) ?? 0) + share / n)
            } else {
                const perLink = share / out.length
                for (const to of out) next.set(to, (next.get(to) ?? 0) + perLink)
            }
        }
        scores = next
    }
    // Scores add up to 1, so show each as a percentage to one decimal place.
    return graph.pages
        .map((page) => ({ page, score: Math.round((scores.get(page) ?? 0) * 1000) / 10 }))
        .sort((a, b) => b.score - a.score || a.page.localeCompare(b.page))
}

export function describeRankRule(rule: RankRule): readonly string[] {
    const weightLine =
        rule.linkWeight === "each-link-one"
            ? "Count 1 vote for every incoming link, no matter who sent it."
            : "Each page splits its current score evenly across its outgoing links."
    const jumpLine = rule.randomJump
        ? "Every step, there is a small chance (15%) of jumping to any page at random."
        : "Only follow links on pages; never jump elsewhere."
    return [weightLine, jumpLine]
}
