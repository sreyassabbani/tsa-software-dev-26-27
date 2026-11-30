/** Which family of ideas the learner's steps belong to, for the reveal and the branch. */

import type { Outcome } from "@/app/labs/secret-messages/judge"
import { recognize } from "@/engine/recognition"
import { createInventionFromRule, families } from "@/labs/secret-messages"
import type { Rule } from "@/labs/secret-messages/rule"
import { history, type RevealId, reveals } from "./script"
import { message } from "./writing"

const isReveal = (id: string): id is RevealId => Object.hasOwn(reveals, id)

/** The family the engine recognizes in these steps on the note, if any. */
export function familyOf(rule: Rule): RevealId | undefined {
    const made = createInventionFromRule(message, rule)
    if (made.kind !== "valid") return
    const found = recognize(made.invention, families)
    return found.kind === "recognized" && isReveal(found.family.id) ? found.family.id : undefined
}

/** With no match, one sentence about what happened to the learner's note. */
export function unknownLine(last: { era: number; outcome: Outcome } | undefined): string {
    if (!last) return history.noneStuck
    return last.outcome.kind === "broken" ? history.noneRead(last.era) : history.noneHeld(last.era)
}
