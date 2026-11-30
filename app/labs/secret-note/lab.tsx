import { useEffect, useId, useRef, useState } from "react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { CardContent } from "./card-content"
import { CompletedCard, owners, summary, TrailToggle } from "./rows"
import { note } from "./script"
import { activeCard } from "./trail"
import { useNoteTrail } from "./use-note-trail"

/** How do you keep a message secret? One trail of cards, from the note to Maya onward. */
export function SecretNoteLab() {
    const actions = useNoteTrail()
    const { trail, results, refused, ready } = actions
    const pastId = useId()
    const active = useRef<HTMLElement>(null)
    const past = useRef<HTMLDivElement>(null)
    const [openAt, setOpenAt] = useState<number>()
    const last = trail.length - 1
    const expanded = openAt === last
    const latest = trail[last - 1]
    const kind = activeCard(trail).kind
    // Each new card takes focus and scrolls into view; a reload does not move the page.
    const arrived = useRef(false)
    // biome-ignore lint/correctness/useExhaustiveDependencies: only move focus on a card transition
    useEffect(() => {
        if (!ready) return
        if (!arrived.current) {
            arrived.current = true
            return
        }
        active.current
            ?.querySelector<HTMLElement>("[data-card-heading]")
            ?.focus({ preventScroll: true })
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const phone = window.matchMedia("(width < 48rem)").matches
        const target = phone ? (past.current ?? active.current) : active.current
        target?.scrollIntoView({ block: "start", behavior: motion ? "instant" : "smooth" })
    }, [last, kind, ready])

    return (
        <Screen width="wide" className="dinner-lab note-lab" top={<LabTopBar title={note.title} />}>
            <div className="dinner-trail">
                {latest ? (
                    <div className="dinner-past" ref={past}>
                        <TrailToggle
                            row={summary(latest, results[last - 1])}
                            owner={owners[latest.kind]}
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
                            {trail.slice(0, last).map((card, at) => (
                                // biome-ignore lint/suspicious/noArrayIndexKey: cards keep their place in an append-only list
                                <li key={at} data-card={card.kind}>
                                    <CompletedCard
                                        row={summary(card, results[at])}
                                        owner={owners[card.kind]}
                                    >
                                        <CardContent
                                            trail={trail}
                                            at={at}
                                            results={results}
                                            refused={refused[at]}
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
                        trail={trail}
                        at={last}
                        results={results}
                        refused={refused[last]}
                        actions={ready ? actions : undefined}
                    />
                </article>
            </div>
        </Screen>
    )
}
