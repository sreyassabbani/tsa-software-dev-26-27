import { labProgress } from "@/app/lib/lab-progress"
import type { LearnerEvent } from "@/app/lib/learner-record"
import { families } from "@/labs/secret-messages"
import type { Rule } from "@/labs/secret-messages/rule"
import { familyOf } from "./found"
import { outsideExample } from "./sample"
import { attack } from "./script"
import { activeCard, latestSteps, type NoteTrail } from "./trail"
import type { Results } from "./use-note-trail"
import { yourWords } from "./writing"

function inventorFor(rule: Rule) {
    const family = families.find(({ id }) => id === familyOf(rule))
    return family && { name: family.by, year: family.year }
}

export function noteLearnerEvents(
    trail: NoteTrail,
    results: Results,
    runId: string,
    day: number
): readonly LearnerEvent[] {
    const events: LearnerEvent[] = []
    let latest: Rule | undefined
    trail.forEach((card, step) => {
        const progress = labProgress({ labId: "telegram", runId, step, day })
        if (card.kind === "steps") {
            if (latest === undefined) events.push(progress.wroteMethod())
            else if (JSON.stringify(latest) !== JSON.stringify(card.rule)) {
                events.push(progress.changedMethod())
            }
            latest = card.rule
        }
        const outcome = results[step]?.outcome
        if (outcome && (card.kind === "attack" || card.kind === "retry")) {
            events.push(
                outcome.kind === "broken"
                    ? progress.snagBroke(attack.progress(card.era))
                    : progress.methodHeld()
            )
        }
        if (card.kind === "history") {
            const inventor = inventorFor(card.rule)
            if (inventor) events.push(progress.metInventor(inventor))
        }
    })
    return events
}

export function noteFinished(
    trail: NoteTrail,
    runId: string,
    day: number
): readonly LearnerEvent[] {
    const last = activeCard(trail)
    const latest = latestSteps(trail)
    const first = trail.find((card) => card.kind === "steps")
    if (last.kind !== "elsewhere" || !latest || !first) return []
    if (!last.read && outsideExample(last.rule, familyOf(last.rule))) return []
    const inventor = inventorFor(last.rule)
    if (!inventor) return []
    const progress = labProgress({ labId: "telegram", runId, step: trail.length - 1, day })
    return [
        progress.finished({
            firstSentence: yourWords(first.writing).join(" "),
            finalSentence: yourWords(latest.writing).join(" "),
            inventor
        })
    ]
}
