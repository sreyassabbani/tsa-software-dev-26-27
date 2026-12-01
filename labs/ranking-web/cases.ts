/**
 * The three hand-built webs used in the Search lab, with fixed layout positions
 * so nodes don't cross and every change reruns all earlier webs cleanly.
 */
import { sampleWeb, spamRingWeb, trapWeb, type WebGraph, type WebPage } from "./graph"
import { type RankedPage, type RankRule, rankPages } from "./rule"
import { type RankFrame, rankFrames } from "./trace"

export type NodePos = { readonly x: number; readonly y: number }
export type WebCaseId = "sample" | "spam-ring" | "closed-loop"

export type WebCase = {
    readonly id: WebCaseId
    readonly title: string
    readonly graph: WebGraph
    readonly positions: Readonly<Record<WebPage, NodePos>>
}

const samplePositions: Readonly<Record<WebPage, NodePos>> = {
    Library: { x: 102, y: 46 },
    Guide: { x: 52, y: 166 },
    News: { x: 156, y: 166 },
    Promo1: { x: 258, y: 46 },
    Promo2: { x: 314, y: 120 },
    Promo3: { x: 258, y: 194 }
}

const spamRingPositions: Readonly<Record<WebPage, NodePos>> = {
    Library: { x: 82, y: 44 },
    Guide: { x: 46, y: 158 },
    News: { x: 132, y: 158 },
    Target: { x: 212, y: 118 },
    Fake1: { x: 308, y: 30 },
    Fake2: { x: 318, y: 86 },
    Fake3: { x: 318, y: 146 },
    Fake4: { x: 308, y: 204 }
}

const trapPositions: Readonly<Record<WebPage, NodePos>> = {
    Reference: { x: 100, y: 32 },
    Home: { x: 44, y: 118 },
    Guide: { x: 100, y: 204 },
    News: { x: 162, y: 118 },
    Index: { x: 226, y: 62 },
    LoopA: { x: 314, y: 62 },
    LoopB: { x: 314, y: 174 }
}

const sampleCase: WebCase = {
    id: "sample",
    title: "The six-page web",
    graph: sampleWeb,
    positions: samplePositions
}

export const webCases: readonly WebCase[] = [
    sampleCase,
    { id: "spam-ring", title: "Four fake pages", graph: spamRingWeb, positions: spamRingPositions },
    { id: "closed-loop", title: "Two pages looping", graph: trapWeb, positions: trapPositions }
]

const casesById = new Map<WebCaseId, WebCase>(webCases.map((c) => [c.id, c]))

export function webCaseFor(id: WebCaseId): WebCase {
    return casesById.get(id) ?? sampleCase
}

export type CaseOutcome = {
    readonly webCase: WebCase
    readonly passed: boolean
    readonly winner: WebPage
    readonly ranking: readonly RankedPage[]
    readonly frames: readonly RankFrame[]
}

export function evaluateCase(webCase: WebCase, rule: RankRule): CaseOutcome {
    const ranking = rankPages(webCase.graph, rule)
    const winner = ranking[0]?.page ?? ""
    // The attack webs fail whenever a planted page takes #1 (matching arsenal.ts).
    const passed =
        webCase.id === "sample"
            ? winner === webCase.graph.trustedTop
            : !webCase.graph.spamPages.includes(winner)
    return {
        webCase,
        passed,
        winner,
        ranking,
        frames: rankFrames(webCase.graph, rule)
    }
}

export function rerunCases(rule: RankRule, caseIds: readonly WebCaseId[]): readonly CaseOutcome[] {
    return caseIds.map((id) => evaluateCase(webCaseFor(id), rule))
}
