import {
    BookOpen,
    CheckCircle2,
    GitFork,
    HelpCircle,
    PenLine,
    Search,
    ShieldCheck,
    Trophy
} from "lucide-react"
import type { TrailOwner, TrailSummary } from "@/components/stage/trail"
import { attack, editor, problem, reading, realWorld } from "./script"
import type { SearchCard } from "./trail"

export function describeSearchCard(card: SearchCard): {
    owner?: TrailOwner
    summary: TrailSummary
} {
    switch (card.kind) {
        case "problem":
            return {
                owner: "you",
                summary: {
                    Icon: Search,
                    value: problem.title,
                    result: card.writing.gutPick
                }
            }
        case "editor":
        case "change":
            return {
                owner: "you",
                summary: { Icon: PenLine, value: editor.changeHeading }
            }
        case "reading":
            return { owner: "you", summary: { Icon: PenLine, value: card.writing.text } }
        case "detail":
            return {
                owner: "snag",
                summary: { Icon: HelpCircle, value: reading.questions[card.detail] }
            }
        case "compare":
            return { owner: "snag", summary: { Icon: HelpCircle, value: reading.compareTitle } }
        case "could-not-read":
            return { owner: "snag", summary: { Icon: HelpCircle, value: reading.unreadable } }
        case "read-back":
            return {
                owner: "you",
                summary: {
                    Icon: PenLine,
                    value:
                        card.writing.way === "words" && card.writing.text
                            ? card.writing.text
                            : card.rule.linkWeight === "each-link-one"
                              ? editor.eachLinkOne
                              : card.rule.randomJump
                                ? `${editor.splitSender} · ${editor.randomJump}`
                                : editor.splitSender
                }
            }
        case "attack":
            return {
                owner: "snag",
                summary: {
                    Icon: GitFork,
                    value: card.caseId === "spam-ring" ? attack.spamRing : attack.closedLoop
                }
            }
        case "held":
            return { owner: "snag", summary: { Icon: ShieldCheck, value: attack.heldLine } }
        case "reveal":
            return { owner: "history", summary: { Icon: BookOpen, value: "Brin & Page, 1998" } }
        case "real-world":
            return {
                owner: "you",
                summary: {
                    Icon: card.rule.randomJump ? CheckCircle2 : Trophy,
                    value: realWorld.title
                }
            }
    }
}
