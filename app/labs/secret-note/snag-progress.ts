import type { Judgement, Outcome } from "@/app/labs/secret-messages/judge"
import { arsenal } from "@/labs/secret-messages"
import { years } from "./script"
import { sameOnNote } from "./settle"
import { latestSteps, type NoteCard, type NoteTrail, tries } from "./trail"

export type SnagCard = Extract<NoteCard, { kind: "attack" | "retry" }>
export type Judged = Extract<Judgement, { kind: "judged" }>
export type Results = Readonly<Record<number, Judged>>

const eras = Object.keys(years).map(Number)
export const lastEra = Math.max(...eras)

export function reachedEra(card: SnagCard, outcome: Outcome): number {
    if (card.kind !== "attack" || card.from === undefined || outcome.kind !== "broken") {
        return card.era
    }
    // The arsenal stops at the first break, oldest first.
    const technique = arsenal.techniques.find(({ id }) => id === outcome.technique.id)
    return Math.max(card.from, technique?.year ?? card.era)
}

export function foldedEras(card: SnagCard, outcome: Outcome): readonly number[] {
    const from = card.kind === "attack" ? card.from : undefined
    if (from === undefined) return []
    const reached = reachedEra(card, outcome)
    return eras.filter((era) => era >= from && era < reached)
}

/** A reveal always compares the authored version that Snag just tested. */
export function revealAfter(
    trail: NoteTrail,
    results: Results,
    refused: Readonly<Record<number, string>> = {}
): Extract<NoteCard, { kind: "history" }> | undefined {
    const attempts = tries(trail).filter(({ at }) => !refused[at])
    const latest = attempts.at(-1)
    if (!latest || latest.at !== trail.length - 1 || attempts.some(({ at }) => !results[at])) {
        return
    }
    const outcome = results[latest.at]?.outcome
    if (!outcome) return
    const firstBreak = attempts.find(({ at }) => results[at]?.outcome.kind === "broken")
    if (firstBreak) {
        const repaired = attempts.some(
            ({ at, card }) =>
                at > firstBreak.at &&
                card.kind === "retry" &&
                !sameOnNote(firstBreak.card.rule, card.rule)
        )
        if (!repaired) return
    } else if (outcome.kind === "survived" && outcome.nextThreat) return

    const authored = latestSteps(trail)
    if (!authored || JSON.stringify(latest.card.rule) !== JSON.stringify(authored.rule)) return
    return { kind: "history", rule: authored.rule, writing: authored.writing }
}
