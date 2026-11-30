/** Finished cards fold to one line each, colored by who spoke: you, Snag, or history. */
import {
    BookOpenCheck,
    ChevronDown,
    Compass,
    Copy,
    Hand,
    History,
    ListOrdered,
    LoaderCircle,
    Lock,
    type LucideIcon,
    MessageCircleQuestion,
    PenLine,
    SquarePen,
    StickyNote,
    TriangleAlert,
    UserRoundCheck,
    UserRoundX
} from "lucide-react"
import { type ReactNode, useState } from "react"
import { detail as detailCopy, folded } from "./script"
import { mayaCanRead } from "./steps-card"
import type { Kind, NoteCard } from "./trail"
import type { Judged } from "./use-note-trail"

export const owners: Record<Kind, "you" | "snag" | "history"> = {
    note: "you",
    words: "you",
    hand: "you",
    reading: "snag",
    detail: "snag",
    compare: "you",
    unreadable: "snag",
    unseen: "you",
    steps: "you",
    same: "snag",
    maya: "you",
    attack: "snag",
    change: "you",
    retry: "snag",
    history: "history",
    elsewhere: "history"
}

type Row = { readonly Icon: LucideIcon; readonly value: string }

function said(card: NoteCard): string {
    if (!("writing" in card)) return ""
    const { writing } = card
    return writing.way === "hand" ? writing.example.toUpperCase() : writing.sentence.trim()
}

export function summary(card: NoteCard, judged?: Judged): Row {
    switch (card.kind) {
        case "note":
            return { Icon: StickyNote, value: said(card) || folded.note }
        case "words":
        case "unreadable":
            return { Icon: PenLine, value: said(card) || folded.unreadable }
        case "hand":
            return { Icon: Hand, value: said(card) || folded.hand }
        case "reading":
            return { Icon: LoaderCircle, value: folded.reading }
        case "detail":
            return {
                Icon: MessageCircleQuestion,
                value: card.answer || folded.detail(detailCopy.questions[card.detail])
            }
        case "compare":
            return { Icon: Copy, value: folded.compare }
        case "unseen":
            return { Icon: MessageCircleQuestion, value: folded.unseen }
        case "steps":
            return { Icon: ListOrdered, value: folded.steps }
        case "same":
            return { Icon: TriangleAlert, value: folded.same }
        case "maya":
            return mayaCanRead(card.rule)
                ? { Icon: UserRoundCheck, value: folded.mayaYes }
                : { Icon: UserRoundX, value: folded.mayaStuck }
        case "attack":
        case "retry":
            if (!judged) return { Icon: LoaderCircle, value: folded.trying(card.era) }
            return judged.outcome.kind === "broken"
                ? { Icon: BookOpenCheck, value: folded.read(card.era) }
                : { Icon: Lock, value: folded.held(card.era) }
        case "change":
            return { Icon: SquarePen, value: said(card) || folded.change }
        case "history":
            return { Icon: History, value: folded.history }
        case "elsewhere":
            return { Icon: Compass, value: folded.elsewhere }
    }
}

function RowValue({ row: { Icon, value } }: { row: Row }) {
    return (
        <span className="dinner-row-value">
            <Icon size={17} aria-hidden="true" className="dinner-owner-icon" />
            <span className="dinner-row-text">{value}</span>
        </span>
    )
}

export function TrailToggle({
    row,
    owner,
    count,
    expanded,
    controls,
    onToggle
}: {
    row: Row
    owner: string
    count: number
    expanded: boolean
    controls: string
    onToggle: () => void
}) {
    return (
        <button
            type="button"
            className="owner-card dinner-trail-toggle"
            data-owner={owner}
            aria-controls={controls}
            aria-expanded={expanded}
            onClick={onToggle}
        >
            <span>
                {folded.title(count)}
                <span className="sr-only">. {row.value}</span>
            </span>
            <span className="dinner-trail-latest" aria-hidden="true">
                <RowValue row={row} />
            </span>
            <ChevronDown size={16} aria-hidden="true" className="dinner-chevron" />
        </button>
    )
}

export function CompletedCard({
    row,
    owner,
    children
}: {
    row: Row
    owner: string
    children: ReactNode
}) {
    // Mount the card's evidence on first open and keep it for later visits.
    const [visited, setVisited] = useState(false)
    return (
        <details
            className="owner-card dinner-completed"
            data-owner={owner}
            onToggle={(event) => {
                if (event.currentTarget.open) setVisited(true)
            }}
        >
            <summary aria-label={row.value}>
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
