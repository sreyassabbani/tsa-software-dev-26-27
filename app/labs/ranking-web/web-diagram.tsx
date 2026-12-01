import { Pause, Play, RotateCcw } from "lucide-react"
import { useEffect, useId, useState } from "react"
import { Button } from "@/components/ui/button"
import type { NodePos, RankFrame, RankRule, WebGraph, WebPage } from "@/labs/ranking-web"
import { playback, problem } from "./script"

const NODE_W = 74
const NODE_H = 36
const NODE_RX = 18

function reducedMotion(): boolean {
    return (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
}

function safeId(value: string): string {
    return value.replace(/[^a-zA-Z0-9_-]/g, "-")
}

export function formatScore(score: number, linkWeight: RankRule["linkWeight"]): string {
    return linkWeight === "each-link-one" ? `${score}` : `${score}%`
}

function edgeEndpoint(from: NodePos, to: NodePos, sign: 1 | -1): { x: number; y: number } {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const hw = NODE_W / 2 + 2
    const hh = NODE_H / 2 + 2
    const scale = 1 / Math.max(Math.abs(dx) / hw || 0.001, Math.abs(dy) / hh || 0.001)
    return {
        x: from.x + sign * dx * scale,
        y: from.y + sign * dy * scale
    }
}

function edgePath(from: NodePos, to: NodePos, hasReverse: boolean): string {
    const p1 = edgeEndpoint(from, to, 1)
    const p2 = edgeEndpoint(to, from, 1)
    if (!hasReverse) return `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    const dist = Math.hypot(dx, dy) || 1
    const nx = (-dy / dist) * 14
    const ny = (dx / dist) * 14
    const cx = (p1.x + p2.x) / 2 + nx
    const cy = (p1.y + p2.y) / 2 + ny
    return `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`
}

/**
 * Interactive SVG web diagram with pill-shaped page nodes (preventing clipped labels
 * and `url(#id)` bugs on spaces), round-by-round liquid fills, and tap inspection.
 */
export function WebDiagram({
    graph,
    positions,
    frames,
    linkWeight = "each-link-one",
    animate = false,
    showChips = true,
    tapHint = problem.tapHint,
    caption,
    onSettledChange
}: {
    graph: WebGraph
    positions: Readonly<Record<WebPage, NodePos>>
    frames?: readonly RankFrame[]
    linkWeight?: RankRule["linkWeight"]
    animate?: boolean
    showChips?: boolean
    tapHint?: string
    caption?: string
    onSettledChange?: (settled: boolean) => void
}) {
    const markerPrefix = useId().replace(/:/g, "")
    const [selected, setSelected] = useState<WebPage>()
    const frameCount = frames?.length ?? 0
    const frameKey = `${animate ? "1" : "0"}:${frameCount}:${
        frames
            ?.at(-1)
            ?.scores.map((s) => `${s.page}=${s.score}`)
            .join(",") ?? ""
    }`
    const [prevKey, setPrevKey] = useState(frameKey)
    const [frameIndex, setFrameIndex] = useState(() =>
        frameCount > 0 ? (animate && !reducedMotion() ? 0 : frameCount - 1) : 0
    )
    const [playing, setPlaying] = useState(() =>
        Boolean(animate && frameCount > 1 && !reducedMotion())
    )

    if (prevKey !== frameKey) {
        setPrevKey(frameKey)
        setFrameIndex(frameCount > 0 ? (animate && !reducedMotion() ? 0 : frameCount - 1) : 0)
        setPlaying(Boolean(animate && frameCount > 1 && !reducedMotion()))
    }

    const atEnd = frameCount <= 1 || frameIndex >= frameCount - 1
    useEffect(() => {
        onSettledChange?.(atEnd)
    }, [atEnd, onSettledChange])

    useEffect(() => {
        if (!playing || frameCount <= 1 || frameIndex >= frameCount - 1) {
            if (frameCount > 0 && frameIndex >= frameCount - 1) setPlaying(false)
            return
        }
        const timer = window.setTimeout(() => setFrameIndex((i) => i + 1), 650)
        return () => window.clearTimeout(timer)
    }, [playing, frameCount, frameIndex])

    const currentFrame = frames?.[Math.min(frameIndex, Math.max(0, frames.length - 1))]
    const scoreMap = new Map<WebPage, number>(
        (currentFrame?.scores ?? []).map(({ page, score }) => [page, score])
    )
    const maxScore = Math.max(1, ...(currentFrame?.scores.map(({ score }) => score) ?? [1]))
    const activeFlows = new Set((currentFrame?.flows ?? []).map(({ from, to }) => `${from}->${to}`))

    const incomingFor = (page: WebPage) =>
        graph.pages.filter((from) => (graph.links[from] ?? []).includes(page))
    const outgoingFor = (page: WebPage) => graph.links[page] ?? []

    return (
        <div className="grid gap-3">
            {frames && frames.length > 1 ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-mono text-ink-soft" aria-live="polite">
                        {currentFrame?.label}
                    </span>
                    <div className="flex items-center gap-1">
                        <Button
                            tone="quiet"
                            onClick={() => {
                                if (frameIndex >= frames.length - 1) {
                                    setFrameIndex(0)
                                    setPlaying(true)
                                } else {
                                    setPlaying((p) => !p)
                                }
                            }}
                        >
                            {playing ? (
                                <Pause size={15} aria-hidden="true" />
                            ) : (
                                <Play size={15} aria-hidden="true" />
                            )}
                            {playing ? playback.pause : playback.play}
                        </Button>
                        <Button
                            tone="bare"
                            className="min-w-11 px-2"
                            aria-label={playback.reset}
                            onClick={() => {
                                setFrameIndex(0)
                                setPlaying(true)
                            }}
                        >
                            <RotateCcw size={15} aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            ) : null}

            <svg
                viewBox="0 0 360 236"
                className="search-web-svg"
                role="img"
                aria-label={caption ?? tapHint}
            >
                <defs>
                    <marker
                        id={`${markerPrefix}-you`}
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-you)" />
                    </marker>
                    <marker
                        id={`${markerPrefix}-snag`}
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-snag)" />
                    </marker>
                    {graph.pages.map((page) => {
                        const pos = positions[page]
                        if (!pos) return null
                        return (
                            <clipPath key={page} id={`${markerPrefix}-clip-${safeId(page)}`}>
                                <rect
                                    x={pos.x - NODE_W / 2 + 1}
                                    y={pos.y - NODE_H / 2 + 1}
                                    width={NODE_W - 2}
                                    height={NODE_H - 2}
                                    rx={NODE_RX - 1}
                                />
                            </clipPath>
                        )
                    })}
                </defs>

                {graph.pages.flatMap((from) =>
                    (graph.links[from] ?? []).map((to) => {
                        const p1 = positions[from]
                        const p2 = positions[to]
                        if (!p1 || !p2) return null
                        const hasReverse = (graph.links[to] ?? []).includes(from)
                        const isSpam = graph.spamPages.includes(from)
                        const flowing = playing && activeFlows.has(`${from}->${to}`)
                        const highlighted =
                            selected !== undefined && (from === selected || to === selected)
                        return (
                            <path
                                key={`${from}->${to}`}
                                d={edgePath(p1, p2, hasReverse)}
                                fill="none"
                                stroke={isSpam ? "var(--color-snag)" : "var(--color-you)"}
                                strokeWidth={highlighted ? 2.4 : 1.5}
                                strokeOpacity={selected !== undefined && !highlighted ? 0.25 : 0.78}
                                markerEnd={`url(#${markerPrefix}-${isSpam ? "snag" : "you"})`}
                                className={flowing ? "search-flow-pulse" : undefined}
                            />
                        )
                    })
                )}

                {graph.pages.map((page) => {
                    const pos = positions[page]
                    if (!pos) return null
                    const isSpam = graph.spamPages.includes(page)
                    const score = scoreMap.get(page)
                    const fillRatio =
                        score !== undefined ? Math.max(0.08, Math.min(1, score / maxScore)) : 0
                    const fillHeight = (NODE_H - 2) * fillRatio
                    const fillY = pos.y + NODE_H / 2 - 1 - fillHeight
                    const edgeColor = isSpam ? "var(--color-snag-edge)" : "var(--color-you-edge)"
                    const softColor = isSpam ? "var(--color-snag-soft)" : "var(--color-you-soft)"
                    const active = selected === page

                    return (
                        // biome-ignore lint/a11y/useSemanticElements: interactive SVG node mirrors semantic inspect buttons below
                        <g
                            key={page}
                            role="button"
                            tabIndex={0}
                            aria-pressed={active}
                            aria-label={
                                score !== undefined
                                    ? `Inspect ${page}, ${formatScore(score, linkWeight)}`
                                    : `Inspect ${page}`
                            }
                            onClick={() => setSelected((cur) => (cur === page ? undefined : page))}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault()
                                    setSelected((cur) => (cur === page ? undefined : page))
                                }
                            }}
                            className="cursor-pointer outline-none focus-visible:opacity-90"
                        >
                            <rect
                                x={pos.x - NODE_W / 2}
                                y={pos.y - NODE_H / 2}
                                width={NODE_W}
                                height={NODE_H}
                                rx={NODE_RX}
                                fill="var(--color-surface)"
                                stroke={edgeColor}
                                strokeWidth={active ? 3 : 1.75}
                            />
                            {score !== undefined ? (
                                <rect
                                    x={pos.x - NODE_W / 2}
                                    y={fillY}
                                    width={NODE_W}
                                    height={fillHeight + 2}
                                    fill={softColor}
                                    clipPath={`url(#${markerPrefix}-clip-${safeId(page)})`}
                                />
                            ) : null}
                            <text
                                x={pos.x}
                                y={score !== undefined ? pos.y - 2 : pos.y + 4}
                                textAnchor="middle"
                                fontSize="10.5"
                                fontWeight="700"
                                fill="var(--color-ink)"
                            >
                                {page}
                            </text>
                            {score !== undefined ? (
                                <text
                                    x={pos.x}
                                    y={pos.y + 11}
                                    textAnchor="middle"
                                    fontSize="9.5"
                                    fontFamily="var(--font-mono)"
                                    fill={edgeColor}
                                >
                                    {formatScore(score, linkWeight)}
                                </text>
                            ) : null}
                        </g>
                    )
                })}
            </svg>

            {showChips ? (
                <div className="flex flex-wrap gap-1.5">
                    {(
                        currentFrame?.scores ??
                        graph.pages.map((page) => ({ page, score: undefined }))
                    ).map(({ page, score }) => {
                        const isSpam = graph.spamPages.includes(page)
                        const active = selected === page
                        return (
                            <button
                                key={page}
                                type="button"
                                aria-pressed={active}
                                aria-label={
                                    score !== undefined
                                        ? `Inspect ${page}, ${formatScore(score, linkWeight)}`
                                        : `Inspect ${page}`
                                }
                                onClick={() =>
                                    setSelected((cur) => (cur === page ? undefined : page))
                                }
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-tile border border-rule bg-surface px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent aria-pressed:border-you"
                            >
                                <span
                                    className="inline-block h-2 w-2 rounded-full"
                                    style={{
                                        background: isSpam
                                            ? "var(--color-snag)"
                                            : "var(--color-you)"
                                    }}
                                    aria-hidden="true"
                                />
                                <span>{page}</span>
                                {score !== undefined ? (
                                    <span className="font-mono text-ink-soft">
                                        {formatScore(score, linkWeight)}
                                    </span>
                                ) : null}
                            </button>
                        )
                    })}
                </div>
            ) : null}

            {selected ? (
                <p className="text-sm text-ink-soft" aria-live="polite">
                    <strong className="text-ink">{selected}:</strong>{" "}
                    {incomingFor(selected).length
                        ? `linked from ${incomingFor(selected).join(", ")}`
                        : "no incoming links"}
                    {" · "}
                    {outgoingFor(selected).length
                        ? `links to ${outgoingFor(selected).join(", ")}`
                        : "no outgoing links"}
                    .
                </p>
            ) : (
                <p className="text-xs text-ink-soft">{tapHint}</p>
            )}
        </div>
    )
}
