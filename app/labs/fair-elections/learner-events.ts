import { labProgress } from "@/app/lib/lab-progress"
import type { LearnerRecord } from "@/app/lib/learner-record"
import { createInvention, families, type VotingRule } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { evaluateRule } from "@/labs/fair-elections/evaluate"
import {
    approvalExcerpt,
    bordaExcerpt,
    condorcetExcerpt,
    coombs,
    wareExcerpt
} from "@/labs/fair-elections/history"
import { playback } from "./script"
import { type Authored, acceptedRules, activeCard, type DinnerTrail } from "./trail"

// Use the same primary sources as the dinner reveal.
const sources = {
    borda: bordaExcerpt,
    plurality: bordaExcerpt,
    irv: wareExcerpt,
    condorcet: condorcetExcerpt,
    approval: approvalExcerpt,
    coombs
}

function inventorFor(rule: VotingRule) {
    const invention = createInvention(rule)
    const family = families.find((candidate) => candidate.matches(invention))?.id
    const { by: name, year } = family ? sources[family] : bordaExcerpt
    return { name, year }
}

const sentence = ({ writing, rule }: Authored) =>
    writing.way === "words" && writing.text.trim()
        ? writing.text.trim()
        : playback
              .steps(rule, dinner)
              .map(({ text }) => text)
              .join(" ")

export function dinnerLearnerEvents(
    previous: DinnerTrail | undefined,
    trail: DinnerTrail,
    runId: string,
    day: number
): LearnerRecord {
    const card = activeCard(trail)
    const before = previous && activeCard(previous)
    if (!previous || before === card) return []
    const progress = labProgress({ labId: "fair-elections", runId, step: trail.length, day })
    if (card.kind === "read-back" && before?.kind !== "read-back") {
        const earlier = previous.findLast((step) => step.kind === "read-back")
        if (!earlier && !previous[0].carried) return [progress.wroteMethod(card.rule)]
        const from = earlier?.rule ?? previous[0].carried?.first
        if (JSON.stringify(from) !== JSON.stringify(card.rule)) {
            return [progress.changedMethod(from, card.rule)]
        }
    }
    if (card.kind === "objection") {
        const { check, baseline } = card.vote
        const place = evaluateRule(check.election, baseline).winner
        return place === undefined ? [] : [progress.snagBroke(place, baseline, check)]
    }
    if (card.kind === "no-new-group" && card.result === "held") {
        const rule: VotingRule | undefined = acceptedRules(trail).latest?.rule
        if (rule) return [progress.methodHeld(rule)]
    }
    if (card.kind === "history") {
        const inventor = inventorFor(card.rule)
        return [progress.metInventor(inventor, inventor)]
    }
    if (card.kind === "baseball-answer") {
        const history = trail.find((step) => step.kind === "history")
        if (history) {
            const first = trail.find((step) => step.kind === "read-back")
            const finalSentence = sentence(history)
            const firstSentence = first ? sentence(first) : finalSentence
            return [
                progress.finished(
                    {
                        firstSentence,
                        finalSentence,
                        inventor: inventorFor(history.rule)
                    },
                    history.rule,
                    finalSentence
                )
            ]
        }
    }
    return []
}
