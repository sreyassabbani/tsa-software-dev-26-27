import {
    ArrowRight,
    ChevronDown,
    History,
    ListOrdered,
    LoaderCircle,
    type LucideIcon,
    MessageCircleQuestion,
    PenLine,
    Scale,
    SquarePen,
    ThumbsDown,
    ThumbsUp,
    Trophy,
    Users
} from "lucide-react"
import { type ReactNode, useState } from "react"
import { RankedBallot, TwoPlaces } from "@/components/icons/voting"
import { evaluateRule } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import {
    baseball,
    change,
    editor,
    history,
    objection,
    problem,
    readBack,
    reading,
    trailCopy
} from "./script"
import type { DinnerCard } from "./trail"

export const owners: Partial<Record<DinnerCard["kind"], "you" | "snag" | "history">> = {
    problem: "you",
    change: "you",
    editor: "you",
    "could-not-read": "you",
    compare: "you",
    "read-back": "you",
    objection: "snag",
    verdict: "snag",
    "earlier-groups": "snag",
    "no-new-group": "snag",
    history: "history"
}

type Row = { Icon: LucideIcon; value?: string; winner?: string; name?: string }

function summary(card: DinnerCard): Row {
    switch (card.kind) {
        case "problem":
            return { Icon: RankedBallot, value: problem.title }
        case "editor":
            return {
                Icon: ListOrdered,
                value: card.writing.way === "steps" ? editor.heading : reading.edit
            }
        case "change":
            return { Icon: SquarePen, value: change.edited, name: change.summary }
        case "reading":
            return { Icon: LoaderCircle, value: reading.working }
        case "detail":
            return card.detail === "tie-break"
                ? { Icon: Scale, value: trailCopy.tie, name: reading.questions[card.detail] }
                : {
                      Icon: MessageCircleQuestion,
                      value: card.answer || reading.questions[card.detail]
                  }
        case "could-not-read":
            return {
                Icon: MessageCircleQuestion,
                value: card.sentence,
                name: reading.unreadable(card.sentence)
            }
        case "compare":
            return { Icon: TwoPlaces, value: reading.choose }
        case "read-back": {
            const winner = evaluateRule(dinner, card.rule).winner
            if (card.writing.way === "steps")
                return { Icon: ListOrdered, winner, name: readBack.stepsSummary(winner) }
            const sentence = card.writing.text
            return {
                Icon: PenLine,
                value: sentence,
                winner,
                name: readBack.summary(sentence, winner)
            }
        }
        case "objection": {
            const winner = evaluateRule(card.vote.check.election, card.vote.baseline).winner
            return { Icon: Users, winner, name: objection.summary(winner) }
        }
        case "verdict":
            return {
                Icon: card.answer === "fair" ? ThumbsUp : ThumbsDown,
                value: objection[card.answer]
            }
        case "earlier-groups":
            return { Icon: Users, value: trailCopy.groups, name: change.groups }
        case "no-new-group":
            return { Icon: Users, value: trailCopy[card.result], name: change[card.result] }
        case "history":
            return { Icon: History, value: history.shortSummary, name: history.summary }
        case "baseball":
            return { Icon: RankedBallot, value: baseball.summary }
        case "baseball-answer":
            return { Icon: Trophy, value: card.answer, name: baseball.defended(card.answer) }
    }
}

function RowValue({ row: { Icon, value, winner } }: { row: Row }) {
    return (
        <span className="dinner-row-value">
            <Icon size={17} aria-hidden="true" className="dinner-owner-icon" />
            {value ? <span className="dinner-row-text">{value}</span> : null}
            {winner ? (
                <>
                    <ArrowRight size={14} aria-hidden="true" className="dinner-owner-icon" />
                    <span>{winner}</span>
                </>
            ) : null}
        </span>
    )
}

export function TrailToggle({
    latest,
    count,
    expanded,
    controls,
    onToggle
}: {
    latest: DinnerCard
    count: number
    expanded: boolean
    controls: string
    onToggle: () => void
}) {
    const row = summary(latest)
    const title = trailCopy.title(count)
    return (
        <button
            type="button"
            className="owner-card dinner-trail-toggle"
            data-owner={owners[latest.kind]}
            aria-controls={controls}
            aria-expanded={expanded}
            onClick={onToggle}
        >
            <span>
                {title}
                <span className="sr-only">. {row.name ?? row.value}</span>
            </span>
            <span className="dinner-trail-latest" aria-hidden="true">
                <RowValue row={row} />
            </span>
            <ChevronDown size={16} aria-hidden="true" className="dinner-chevron" />
        </button>
    )
}

export function CompletedCard({ card, children }: { card: DinnerCard; children: ReactNode }) {
    const row = summary(card)
    // Mount evidence on first open and keep it ready for subsequent visits.
    const [visited, setVisited] = useState(false)
    return (
        <details
            className="owner-card dinner-completed"
            data-owner={owners[card.kind]}
            onToggle={(event) => {
                if (event.currentTarget.open) setVisited(true)
            }}
        >
            <summary aria-label={row.name}>
                <RowValue row={row} />
                <ChevronDown size={16} aria-hidden="true" className="dinner-chevron" />
            </summary>
            {visited ? (
                <div className="dinner-fold">
                    <div className="dinner-card">{children}</div>
                </div>
            ) : null}
        </details>
    )
}
