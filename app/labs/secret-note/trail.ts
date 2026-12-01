/**
 * The secret-note lab as one trail of cards. Each card answers the button the
 * learner pressed on the card above it, and only the cards listed in `next` may
 * follow. Snag's verdicts are not stored here: they are recomputed from the rule
 * and year, so a saved trail can never carry a made-up result.
 */

import type { HintReply } from "@/app/translator/hint"
import type { NotACipher } from "@/engine/translation"
import type { DetailKey } from "@/labs/secret-messages/details"
import type { Rule } from "@/labs/secret-messages/rule"
import type { Writing } from "./writing"

export type Unreadable =
    | { readonly kind: "named-method" }
    | { readonly kind: "not-a-cipher"; readonly what: NotACipher }
    | { readonly kind: "unsupported" }
    | { readonly kind: "offline" }
    | { readonly kind: "unavailable" }

/** Why a by-hand card opened: first ask, another pair, one more word, or no match. */
export type HandOpening = "first" | "another" | "next" | "more" | "mismatch"

export type NoteCard =
    | { readonly kind: "note"; readonly writing: Writing }
    | { readonly kind: "words"; readonly writing: Writing; readonly opening: "switch" | "edit" }
    | { readonly kind: "hand"; readonly writing: Writing; readonly opening: HandOpening }
    | { readonly kind: "reading"; readonly writing: Writing }
    | {
          readonly kind: "detail"
          readonly writing: Writing
          readonly detail: DetailKey
          readonly answer: string
      }
    | { readonly kind: "compare"; readonly writing: Writing; readonly rules: readonly Rule[] }
    | {
          readonly kind: "unreadable"
          readonly writing: Writing
          readonly reason: Unreadable
          readonly help?: HintReply | { readonly kind: "pending" }
      }
    | {
          readonly kind: "unseen"
          readonly writing: Writing
          readonly rule: Rule
          readonly unseen: readonly string[]
      }
    | { readonly kind: "steps"; readonly writing: Writing; readonly rule: Rule }
    | { readonly kind: "same"; readonly writing: Writing }
    | { readonly kind: "maya"; readonly writing: Writing; readonly rule: Rule }
    | { readonly kind: "attack"; readonly rule: Rule; readonly era: number }
    | { readonly kind: "change"; readonly writing: Writing }
    | { readonly kind: "retry"; readonly rule: Rule; readonly era: number }
    | { readonly kind: "history"; readonly writing: Writing; readonly rule: Rule }
    | { readonly kind: "elsewhere"; readonly rule: Rule; readonly read: boolean }

export type Kind = NoteCard["kind"]
type First = Extract<NoteCard, { kind: "note" }>
export type NoteTrail = readonly [First, ...NoteCard[]]

/** What the learner turned their writing into. */
const settled: readonly Kind[] = ["steps", "compare", "unseen", "same"]

/** A reading in progress is replaced by what it found. */
const readingResults: readonly Kind[] = ["detail", "compare", "unreadable", ...settled]

const next: Record<Kind, readonly Kind[]> = {
    note: ["reading", "hand"],
    words: ["reading", "hand"],
    hand: [...settled, "hand", "words", "unreadable"],
    reading: [],
    detail: ["reading", "words"],
    compare: ["steps", "same", "words", "hand"],
    unreadable: ["reading", "hand"],
    unseen: ["steps", "same"],
    steps: ["maya", "change"],
    same: ["change"],
    maya: ["attack", "retry", "change"],
    attack: ["attack", "change", "history"],
    change: ["reading", ...settled, "hand", "unreadable"],
    retry: ["attack", "change", "history"],
    history: ["elsewhere"],
    elsewhere: []
}

/** Cards the learner edits in place while they are the newest. */
const editable: readonly Kind[] = [
    "note",
    "words",
    "hand",
    "detail",
    "unreadable",
    "change",
    "elsewhere"
]

export const activeCard = (trail: NoteTrail): NoteCard => trail.at(-1) ?? trail[0]

export function canFollow(previous: NoteCard, card: NoteCard): boolean {
    const allowed = next[previous.kind]
    // A saved trail keeps what a reading found in the reading's place.
    return (
        allowed.includes(card.kind) ||
        (allowed.includes("reading") && readingResults.includes(card.kind))
    )
}

export function appendCard(trail: NoteTrail, card: NoteCard): NoteTrail {
    return canFollow(activeCard(trail), card) ? [...trail, card] : trail
}

export function reviseCard(trail: NoteTrail, card: NoteCard): NoteTrail {
    const current = activeCard(trail)
    const found = current.kind === "reading" && readingResults.includes(card.kind)
    const edit = current.kind === card.kind && editable.includes(card.kind)
    if (!found && !edit) return trail
    if (trail.length === 1) return card.kind === "note" ? [card] : trail
    return [trail[0], ...trail.slice(1, -1), card]
}

/** Every time Snag tried to read the note, oldest first, with its card's place. */
export function tries(trail: NoteTrail) {
    return trail.flatMap((card, at) =>
        card.kind === "attack" || card.kind === "retry" ? [{ at, card }] : []
    )
}

/** The latest year Snag has reached, so a new version starts there. */
export function latestEra(trail: NoteTrail): number | undefined {
    return tries(trail).at(-1)?.card.era
}

/** The newest version of the steps the learner settled on. */
export function latestSteps(trail: NoteTrail) {
    return trail.findLast(
        (card): card is Extract<NoteCard, { kind: "steps" }> => card.kind === "steps"
    )
}
