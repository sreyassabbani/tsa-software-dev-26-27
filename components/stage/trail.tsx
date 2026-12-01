import { ArrowRight, ChevronDown, type LucideIcon } from "lucide-react"
import { type ReactNode, useEffect, useId, useRef, useState } from "react"
import "./trail.css"
import "./trail-desktop.css"

export type TrailOwner = "you" | "snag" | "history"

export type TrailSummary = { Icon: LucideIcon; value?: string; result?: string; name?: string }

export type TrailProps<Card extends { kind: string }> = {
    cards: readonly [Card, ...Card[]]
    describe: (card: Card) => { owner?: TrailOwner; summary: TrailSummary }
    renderCard: (card: Card, index: number, mode: "active" | "completed") => ReactNode
    pastLabel: (count: number) => string
    ready?: boolean
}

export function TrailHeading({
    children,
    className = "stage-trail-card-heading"
}: {
    children: ReactNode
    className?: string
}) {
    return (
        <h2 data-card-heading tabIndex={-1} className={className}>
            {children}
        </h2>
    )
}

function RowValue({ Icon, value, result }: TrailSummary) {
    return (
        <span className="stage-row-value">
            <Icon size={17} aria-hidden="true" className="stage-row-icon" />
            {value ? <span className="stage-row-text">{value}</span> : null}
            {result ? (
                <>
                    <ArrowRight size={14} aria-hidden="true" className="stage-row-icon" />
                    <span>{result}</span>
                </>
            ) : null}
        </span>
    )
}

function CompletedCard({
    owner,
    summary,
    render
}: {
    owner?: TrailOwner
    summary: TrailSummary
    render: () => ReactNode
}) {
    // Keep evidence mounted once opened so listeners can return to it where they left off.
    const [visited, setVisited] = useState(false)
    return (
        <details
            className="owner-card stage-completed"
            data-owner={owner}
            onToggle={(event) => {
                if (event.currentTarget.open) setVisited(true)
            }}
        >
            <summary aria-label={summary.name}>
                <RowValue {...summary} />
                <ChevronDown size={16} aria-hidden="true" className="stage-chevron" />
            </summary>
            {visited ? (
                <div className="stage-fold">
                    <div className="stage-trail-card">{render()}</div>
                </div>
            ) : null}
        </details>
    )
}

export function Trail<Card extends { kind: string }>({
    cards,
    describe,
    renderCard,
    pastLabel,
    ready = true
}: TrailProps<Card>) {
    const pastId = useId()
    const active = useRef<HTMLElement>(null)
    const past = useRef<HTMLDivElement>(null)
    const [openAt, setOpenAt] = useState<number>()
    const last = cards.length - 1
    const card = cards[last] ?? cards[0]
    const activeKey = `${last}-${card.kind}`
    const expanded = openAt === last
    const latest = last > 0 ? describe(cards[last - 1] ?? cards[0]) : undefined

    // biome-ignore lint/correctness/useExhaustiveDependencies: focus only when the active card changes or its data loads
    useEffect(() => {
        if (!ready || last === 0) return
        const element = active.current
        const focusTarget = element?.querySelector<HTMLElement>("[data-card-heading]") ?? element
        focusTarget?.focus({ preventScroll: true })
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const folded = window.matchMedia("(width < 64rem)").matches
        const target = folded ? (past.current ?? element) : element
        target?.scrollIntoView({ block: "start", behavior: motion ? "instant" : "smooth" })
    }, [activeKey, last, ready])

    return (
        <div className="stage-trail">
            {latest ? (
                <div className="stage-past" ref={past}>
                    <button
                        type="button"
                        className="owner-card stage-trail-toggle"
                        data-owner={latest.owner}
                        aria-controls={pastId}
                        aria-expanded={expanded}
                        onClick={() => setOpenAt(expanded ? undefined : last)}
                    >
                        <span>
                            {pastLabel(last)}
                            <span className="sr-only">
                                . {latest.summary.name ?? latest.summary.value}
                            </span>
                        </span>
                        <span className="stage-trail-latest" aria-hidden="true">
                            <RowValue {...latest.summary} />
                        </span>
                        <ChevronDown size={16} aria-hidden="true" className="stage-chevron" />
                    </button>
                    <p className="stage-past-title" aria-hidden="true">
                        {pastLabel(last)}
                    </p>
                    <ol
                        id={pastId}
                        aria-label={pastLabel(last)}
                        className="stage-trail stage-past-list"
                        data-expanded={expanded}
                    >
                        {cards.slice(0, last).map((step, index) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: completed cards keep their positions
                            <li key={index} data-card={step.kind}>
                                <CompletedCard
                                    {...describe(step)}
                                    render={() => renderCard(step, index, "completed")}
                                />
                            </li>
                        ))}
                    </ol>
                </div>
            ) : null}
            <article
                key={activeKey}
                ref={active}
                tabIndex={-1}
                className="owner-card stage-trail-card stage-active"
                data-card={card.kind}
                data-active
                data-owner={describe(card).owner}
            >
                {renderCard(card, last, "active")}
            </article>
        </div>
    )
}
