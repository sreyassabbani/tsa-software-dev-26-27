/**
 * Round-by-round trace of a ranking rule across a graph, matching `rankPages`
 * at the final round so animation and verdict always show the exact same numbers.
 */
import type { WebGraph, WebPage } from "./graph"
import { type RankedPage, type RankRule, rankPages } from "./rule"

export type EdgeFlow = {
    readonly from: WebPage
    readonly to: WebPage
    readonly share: number
}

export type RankFrame = {
    readonly round: number
    readonly label: string
    readonly scores: readonly RankedPage[]
    readonly flows: readonly EdgeFlow[]
}

const damping = 0.85
const totalRounds = 40
const snapshots = new Set([1, 2, 4, 8, 20, totalRounds])

function sortScores(
    pages: readonly WebPage[],
    values: ReadonlyMap<WebPage, number>,
    scale: number
) {
    return pages
        .map((page) => ({
            page,
            score: Math.round((values.get(page) ?? 0) * scale) / (scale === 1 ? 1 : 10)
        }))
        .sort((a, b) => b.score - a.score || a.page.localeCompare(b.page))
}

function directFrames(graph: WebGraph): readonly RankFrame[] {
    const empty = new Map<WebPage, number>(graph.pages.map((page) => [page, 0]))
    const counts = new Map<WebPage, number>(graph.pages.map((page) => [page, 0]))
    const flows: EdgeFlow[] = []

    for (const from of graph.pages) {
        for (const to of graph.links[from] ?? []) {
            counts.set(to, (counts.get(to) ?? 0) + 1)
            flows.push({ from, to, share: 1 })
        }
    }

    return [
        {
            round: 0,
            label: "Before counting",
            scores: sortScores(graph.pages, empty, 1),
            flows: []
        },
        {
            round: 1,
            label: "Every link counted once",
            scores: sortScores(graph.pages, counts, 1),
            flows
        }
    ]
}

export function rankFrames(graph: WebGraph, rule: RankRule): readonly RankFrame[] {
    if (rule.linkWeight === "each-link-one") return directFrames(graph)

    const n = graph.pages.length
    let scores = new Map<WebPage, number>(graph.pages.map((page) => [page, 1 / n]))
    const factor = rule.randomJump ? damping : 1
    const frames: RankFrame[] = [
        {
            round: 0,
            label: "Everyone starts equal",
            scores: sortScores(graph.pages, scores, 1000),
            flows: []
        }
    ]

    for (let step = 1; step <= totalRounds; step++) {
        const next = new Map<WebPage, number>(
            graph.pages.map((page) => [page, rule.randomJump ? (1 - damping) / n : 0])
        )
        const flows: EdgeFlow[] = []
        for (const from of graph.pages) {
            const out = graph.links[from] ?? []
            const share = (scores.get(from) ?? 0) * factor
            if (out.length === 0) {
                for (const page of graph.pages) next.set(page, (next.get(page) ?? 0) + share / n)
            } else {
                const perLink = share / out.length
                for (const to of out) {
                    next.set(to, (next.get(to) ?? 0) + perLink)
                    flows.push({ from, to, share: Math.round(perLink * 1000) / 10 })
                }
            }
        }
        scores = next
        if (snapshots.has(step)) {
            frames.push({
                round: step,
                label: step === totalRounds ? `After ${totalRounds} rounds` : `Round ${step}`,
                scores:
                    step === totalRounds
                        ? rankPages(graph, rule)
                        : sortScores(graph.pages, scores, 1000),
                flows
            })
        }
    }
    return frames
}
