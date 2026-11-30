import { type ReactNode, useEffect, useRef, useState } from "react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { evaluateRule } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { CardContent } from "./card-content"
import { baseball, change, editor, history, objection, problem, readBack, reading } from "./script"
import type { DinnerCard } from "./trail"
import { useDinnerTrail } from "./use-dinner-trail"

function summary(card: DinnerCard): ReactNode {
    switch (card.kind) {
        case "problem":
            return problem.title
        case "editor":
            return card.writing.way === "steps" ? editor.heading : reading.edit
        case "change":
            return change.summary
        case "reading":
            return reading.working
        case "detail":
            return reading.questions[card.detail]
        case "could-not-read":
            return reading.unreadable(card.sentence)
        case "compare":
            return reading.choose
        case "read-back": {
            const winner = evaluateRule(dinner, card.rule).winner
            if (card.writing.way === "steps") return readBack.stepsSummary(winner)
            const { words, result } = readBack.summary(card.writing.text, winner)
            return (
                <span className="dinner-result-summary">
                    <span className="dinner-summary-words">{words}</span>
                    <span>{result}</span>
                </span>
            )
        }
        case "objection":
            return objection.summary(
                evaluateRule(card.vote.check.election, card.vote.baseline).winner
            )
        case "verdict":
            return objection[card.answer]
        case "earlier-groups":
            return change.groups
        case "no-new-group":
            return change[card.result]
        case "history":
            return history.summary
        case "baseball":
            return baseball.summary
        case "baseball-answer":
            return baseball.defended(card.answer)
    }
}

function CompletedCard({ label, children }: { label: ReactNode; children: ReactNode }) {
    const [open, setOpen] = useState(false)
    return (
        <details
            className="dinner-completed"
            onToggle={(event) => setOpen(event.currentTarget.open)}
        >
            <summary>
                <span>{label}</span>
            </summary>
            {open ? <div className="dinner-card">{children}</div> : null}
        </details>
    )
}

export function FairElectionsLab({ words, byHand }: { words?: string; byHand?: boolean }) {
    const actions = useDinnerTrail(words, byHand)
    const { trail, ready } = actions
    const active = useRef<HTMLElement>(null)
    const last = trail.length - 1
    const kind = trail[last]?.kind
    // The active heading changes when a card is appended or the reading finishes.
    // biome-ignore lint/correctness/useExhaustiveDependencies: the title changes on these transitions, not when someone types
    useEffect(() => {
        if (!ready || last === 0) return
        const heading = active.current?.querySelector<HTMLElement>("[data-card-heading]")
        heading?.focus({ preventScroll: true })
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        active.current?.scrollIntoView({ block: "start", behavior: motion ? "instant" : "smooth" })
    }, [last, kind, ready])

    const firstGroup = trail.findIndex((card) => card.kind === "objection")

    return (
        <Screen width="wide" className="dinner-lab" top={<LabTopBar title={problem.title} />}>
            <ol className="dinner-trail">
                {trail.map((card, index) => {
                    const isActive = index === last
                    const hasGroup =
                        (trail[0].carried?.votes.length ?? 0) > 0 ||
                        (firstGroup !== -1 && firstGroup < index)
                    return (
                        // biome-ignore lint/suspicious/noArrayIndexKey: cards occupy fixed positions in an append-only list
                        <li key={index} data-card={card.kind} data-active={isActive || undefined}>
                            {isActive ? (
                                <article
                                    key={card.kind}
                                    ref={active}
                                    className="dinner-card dinner-active"
                                >
                                    <CardContent
                                        card={card}
                                        hasGroup={hasGroup}
                                        actions={ready ? actions : undefined}
                                    />
                                </article>
                            ) : (
                                <CompletedCard label={summary(card)}>
                                    <CardContent
                                        card={card}
                                        hasGroup={hasGroup}
                                        after={trail[index + 1]}
                                    />
                                </CompletedCard>
                            )}
                        </li>
                    )
                })}
            </ol>
        </Screen>
    )
}
