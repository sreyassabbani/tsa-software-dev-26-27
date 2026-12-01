/** Finished cards fold to one line each, colored by who spoke: you, Snag, or history. */
import {
    BookOpenCheck,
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
