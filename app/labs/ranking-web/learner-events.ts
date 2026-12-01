import { labProgress } from "@/app/lib/lab-progress"
import type { LearnerRecord } from "@/app/lib/learner-record"
import { recognize } from "@/engine/recognition"
import {
    brinPage,
    createInvention,
    describeRankRule,
    families,
    type RankRule
} from "@/labs/ranking-web"
import { type AuthoredSearch, activeCard, type SearchTrail } from "./trail"

function inventorFor(rule: RankRule) {
    const match = recognize(createInvention(rule), families)
    if (match.kind === "recognized") {
        return { name: match.family.by, year: match.family.year }
    }
    return { name: brinPage.by, year: brinPage.year }
}

const sentenceFor = ({ writing, rule }: AuthoredSearch) =>
    writing.way === "words" && writing.text.trim()
        ? writing.text.trim()
        : describeRankRule(rule).join(" ")

export function searchLearnerEvents(
    previous: SearchTrail | undefined,
    trail: SearchTrail,
    runId: string,
    day: number
): LearnerRecord {
    const card = activeCard(trail)
    const before = previous && activeCard(previous)
    if (!previous || before === card) return []
    const progress = labProgress({ labId: "ranking-web", runId, step: trail.length, day })

    if (card.kind === "read-back" && before?.kind !== "read-back") {
        const earlier = previous.findLast((step) => step.kind === "read-back")
        if (!earlier) return [progress.wroteMethod(card.rule)]
        if (JSON.stringify(earlier.rule) !== JSON.stringify(card.rule)) {
            return [progress.changedMethod(earlier.rule, card.rule)]
        }
    }
    if (card.kind === "attack") {
        const label = card.caseId === "spam-ring" ? "Target" : "LoopB"
        return [progress.snagBroke(label, card.rule, card.caseId)]
    }
    if (card.kind === "held") {
        return [progress.methodHeld(card.rule)]
    }
    if (card.kind === "reveal") {
        const inventor = inventorFor(card.rule)
        return [progress.metInventor(inventor, inventor)]
    }
    if (card.kind === "real-world") {
        const first = trail.find((step) => step.kind === "read-back")
        const finalSentence = sentenceFor(card)
        const firstSentence = first ? sentenceFor(first) : finalSentence
        return [
            progress.finished(
                { firstSentence, finalSentence, inventor: inventorFor(card.rule) },
                card.rule,
                finalSentence
            )
        ]
    }
    return []
}
