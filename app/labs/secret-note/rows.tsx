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
    Trophy,
    UserRoundCheck,
    UserRoundX
} from "lucide-react"
import type { TrailOwner } from "@/components/stage/trail"
import { detail as detailCopy, folded } from "./script"
import { type Judged, reachedEra } from "./snag-progress"
import { mayaCanRead } from "./steps-card"
import type { Kind, NoteCard } from "./trail"

export const owners: Partial<Record<Kind, TrailOwner>> = {
    note: "you",
    words: "you",
    hand: "you",
    reading: "snag",
    detail: "snag",
    compare: "you",
    unreadable: "you",
    unseen: "you",
    steps: "you",
    same: "snag",
    maya: "you",
    attack: "snag",
    change: "you",
    retry: "snag",
    history: "history"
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
            return { Icon: StickyNote, value: folded.note }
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
            return { Icon: ListOrdered, value: said(card) || folded.steps }
        case "same":
            return { Icon: TriangleAlert, value: folded.same }
        case "maya":
            return mayaCanRead(card.rule)
                ? { Icon: UserRoundCheck, value: folded.mayaYes }
                : { Icon: UserRoundX, value: folded.mayaStuck }
        case "attack":
        case "retry":
            if (!judged)
                return {
                    Icon: LoaderCircle,
                    value: folded.trying(
                        card.kind === "attack" ? (card.from ?? card.era) : card.era
                    )
                }
            return judged.outcome.kind === "broken"
                ? { Icon: BookOpenCheck, value: folded.read(reachedEra(card, judged.outcome)) }
                : { Icon: Lock, value: folded.held(reachedEra(card, judged.outcome)) }
        case "change":
            return { Icon: SquarePen, value: folded.change }
        case "history":
            return { Icon: History, value: folded.history }
        case "elsewhere":
            return { Icon: Compass, value: folded.elsewhere }
        case "finished":
            return { Icon: Trophy, value: folded.finished }
    }
}
