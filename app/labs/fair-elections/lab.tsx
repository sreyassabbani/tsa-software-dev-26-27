import { useEffect, useId, useRef, useState } from "react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { CardContent } from "./card-content"
import { problem } from "./script"
import { activeCard } from "./trail"
import { CompletedCard, owners, TrailToggle } from "./trail-rows"
import { useDinnerTrail } from "./use-dinner-trail"

export function FairElectionsLab({ words, byHand }: { words?: string; byHand?: boolean }) {
    const actions = useDinnerTrail(words, byHand)
    const { trail, ready } = actions
    const pastId = useId()
    const active = useRef<HTMLElement>(null)
    const past = useRef<HTMLDivElement>(null)
    const [openAt, setOpenAt] = useState<number | undefined>(undefined)
    const last = trail.length - 1
    const expanded = openAt === last
    const latest = trail[last - 1]
    const card = activeCard(trail)
    const kind = card.kind
    // The active heading changes when a card is appended or the reading finishes.
    // biome-ignore lint/correctness/useExhaustiveDependencies: only move focus on a card transition
    useEffect(() => {
        if (!ready || last === 0) return
        active.current
            ?.querySelector<HTMLElement>("[data-card-heading]")
            ?.focus({ preventScroll: true })
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const phone = window.matchMedia("(width < 48rem)").matches
        const target = phone ? (past.current ?? active.current) : active.current
        target?.scrollIntoView({ block: "start", behavior: motion ? "instant" : "smooth" })
    }, [last, kind, ready])

    const firstGroup = trail.findIndex((step) => step.kind === "objection")
    const hasGroup = (index: number) =>
        (trail[0].carried?.votes.length ?? 0) > 0 || (firstGroup !== -1 && firstGroup < index)

    return (
        <Screen width="wide" className="dinner-lab" top={<LabTopBar title={problem.title} />}>
            <div className="dinner-trail">
                {latest ? (
                    <div className="dinner-past" ref={past}>
                        <TrailToggle
                            latest={latest}
                            count={last}
                            expanded={expanded}
                            controls={pastId}
                            onToggle={() => setOpenAt(expanded ? undefined : last)}
                        />
                        <ol
                            id={pastId}
                            className="dinner-trail dinner-past-list"
                            data-expanded={expanded}
                        >
                            {trail.slice(0, last).map((step, index) => (
                                // biome-ignore lint/suspicious/noArrayIndexKey: cards occupy fixed positions in an append-only list
                                <li key={index} data-card={step.kind}>
                                    <CompletedCard card={step}>
                                        <CardContent
                                            card={step}
                                            hasGroup={hasGroup(index)}
                                            after={trail[index + 1]}
                                        />
                                    </CompletedCard>
                                </li>
                            ))}
                        </ol>
                    </div>
                ) : null}
                <article
                    key={`${last}-${kind}`}
                    ref={active}
                    className="owner-card dinner-card dinner-active"
                    data-card={kind}
                    data-active
                    data-owner={owners[kind]}
                >
                    <CardContent
                        card={card}
                        hasGroup={hasGroup(last)}
                        actions={ready ? actions : undefined}
                    />
                </article>
            </div>
        </Screen>
    )
}
