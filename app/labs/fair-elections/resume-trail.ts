import { emptyDraft } from "@/labs/fair-elections"
import { chosenRule } from "./invent"
import { readDraft } from "./read-draft"
import type { FairElectionsDraft } from "./saved-draft"
import { restoreVotes } from "./saved-votes"
import { appendCard, type DinnerTrail, type Writing } from "./trail"

export function startTrail(words?: string, byHand?: boolean): DinnerTrail {
    const writing: Writing = { way: "words", text: words ?? "", draft: emptyDraft }
    const trail: DinnerTrail = [{ kind: "problem", writing }]
    if (words) return appendCard(trail, { kind: "reading", writing })
    if (byHand) return appendCard(trail, { kind: "editor", writing: { ...writing, way: "steps" } })
    return trail
}

export function resumeTrail(
    saved: FairElectionsDraft | null,
    words?: string,
    byHand?: boolean
): DinnerTrail {
    const restored = readDraft(saved)
    if (!restored) return startTrail(words, byHand)
    const { saved: previous, invent } = restored
    if (words && (previous.entryWords ?? previous.checked?.entryWords) !== words) {
        return startTrail(words, byHand)
    }
    if (previous.trail) return previous.trail

    // Old saves recorded the current draft and rule baselines. Recover what they
    // recorded without inventing a fairness answer or a sentence for an old rule.
    const writing: Writing = {
        way: byHand ? "steps" : invent.way,
        text: invent.text,
        draft: invent.draft
    }
    const rule = previous.checked?.latest ?? chosenRule(invent)
    const first = previous.checked?.first ?? rule
    const votes = previous.checked
        ? restoreVotes(previous.checked.voteRules ?? [previous.checked.first])
        : []
    const trail: DinnerTrail = [
        { kind: "problem", writing, carried: first ? { first, votes } : undefined }
    ]
    if (rule && first && (previous.stage === "revealing" || previous.stage === "applying")) {
        const history: DinnerTrail = [...trail, { kind: "history", rule, writing }]
        return previous.stage === "revealing"
            ? history
            : appendCard(history, {
                  kind: "baseball",
                  rule,
                  first,
                  writing,
                  revised: JSON.stringify(first) !== JSON.stringify(rule)
              })
    }
    return writing.way === "steps" ? appendCard(trail, { kind: "editor", writing }) : trail
}
