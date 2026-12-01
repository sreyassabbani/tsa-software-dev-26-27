import {
    History,
    ListOrdered,
    LoaderCircle,
    MessageCircleQuestion,
    PenLine,
    Scale,
    SquarePen,
    ThumbsDown,
    ThumbsUp,
    Trophy,
    Users
} from "lucide-react"
import { RankedBallot, TwoPlaces } from "@/components/icons/voting"
import type { TrailOwner, TrailSummary } from "@/components/stage/trail"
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

const owners: Partial<Record<DinnerCard["kind"], TrailOwner>> = {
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

export const describeDinnerCard = (card: DinnerCard) => ({
    owner: owners[card.kind],
    summary: summary(card)
})

function summary(card: DinnerCard): TrailSummary {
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
                name: card.reason === "stuck" ? reading.stuck : reading.unreadable
            }
        case "compare":
            return { Icon: TwoPlaces, value: reading.choose }
        case "read-back": {
            const winner = evaluateRule(dinner, card.rule).winner
            if (card.writing.way === "steps")
                return { Icon: ListOrdered, result: winner, name: readBack.stepsSummary(winner) }
            const sentence = card.writing.text
            return {
                Icon: PenLine,
                value: sentence,
                result: winner,
                name: readBack.summary(sentence, winner)
            }
        }
        case "objection": {
            const winner = evaluateRule(card.vote.check.election, card.vote.baseline).winner
            return { Icon: Users, result: winner, name: objection.summary(winner) }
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
