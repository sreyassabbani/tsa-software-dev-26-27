import type { HintReply } from "@/app/translator/hint"
import type { DetailKey, Draft, VotingRule } from "@/labs/fair-elections"
import type { Check } from "@/labs/fair-elections/checks"
import type { ReadingPhase } from "./reading-state"
import type { SavedVote } from "./saved-votes"

export type Writing = {
    readonly way: "words" | "steps"
    readonly text: string
    readonly draft: Draft
}
export type Authored = { readonly writing: Writing; readonly rule: VotingRule }
export type Verdict = "fair" | "unfair"
export type Pitcher = "Justin Verlander" | "Rick Porcello"
type Reading =
    | (Extract<ReadingPhase, { kind: "detail" }> & { readonly answer?: string })
    | Extract<ReadingPhase, { kind: "compare" }>
    | (Extract<ReadingPhase, { kind: "could-not-read" }> & {
          readonly sentence: string
          readonly help?: HintReply | { readonly kind: "pending" }
      })

export type DinnerCard =
    | {
          readonly kind: "problem"
          readonly writing: Writing
          readonly carried?: { first: VotingRule; votes: readonly SavedVote[] }
      }
    | { readonly kind: "change"; readonly writing: Writing }
    | { readonly kind: "editor"; readonly writing: Writing }
    | { readonly kind: "reading"; readonly writing: Writing; readonly detail?: DetailKey }
    | (Reading & { readonly writing: Writing })
    | ({ readonly kind: "read-back" } & Authored)
    | {
          readonly kind: "objection"
          readonly vote: SavedVote
          readonly opening: "first" | "fixed" | "another"
      }
    | { readonly kind: "verdict"; readonly vote: SavedVote; readonly answer: Verdict }
    | {
          readonly kind: "earlier-groups"
          readonly rule: VotingRule
          readonly votes: readonly SavedVote[]
      }
    | { readonly kind: "no-new-group"; readonly result: "held" | "seen" }
    | ({ readonly kind: "history" } & Authored)
    | ({
          readonly kind: "baseball"
          readonly first: VotingRule
          readonly revised: boolean
      } & Authored)
    | { readonly kind: "baseball-answer"; readonly answer: Pitcher }

type Problem = Extract<DinnerCard, { kind: "problem" }>
export type DinnerTrail = readonly [Problem, ...DinnerCard[]]

const next: Record<DinnerCard["kind"], readonly DinnerCard["kind"][]> = {
    problem: ["reading", "editor", "could-not-read"],
    change: ["reading", "editor", "read-back", "could-not-read"],
    editor: ["reading", "editor", "read-back", "could-not-read"],
    reading: ["editor"],
    detail: ["reading", "editor"],
    compare: ["read-back"],
    "could-not-read": ["reading", "editor"],
    "read-back": ["change", "objection", "earlier-groups", "no-new-group"],
    objection: ["verdict"],
    verdict: ["change", "history"],
    "earlier-groups": ["objection", "no-new-group"],
    "no-new-group": ["history"],
    history: ["baseball"],
    baseball: ["baseball-answer"],
    "baseball-answer": []
}

export const activeCard = (trail: DinnerTrail) => trail.at(-1) ?? trail[0]

export function canFollow(previous: DinnerCard, card: DinnerCard): boolean {
    if (previous.kind === "problem" && previous.carried && card.kind === "history") return true
    return (
        next[previous.kind].includes(card.kind) ||
        (next[previous.kind].includes("reading") && isReadingResult(card))
    )
}

function isReadingResult(card: DinnerCard) {
    return (
        card.kind === "detail" ||
        card.kind === "compare" ||
        card.kind === "could-not-read" ||
        card.kind === "read-back"
    )
}

export function appendCard(trail: DinnerTrail, card: DinnerCard): DinnerTrail {
    return next[activeCard(trail).kind].includes(card.kind) ? [...trail, card] : trail
}

export function reviseCard(trail: DinnerTrail, card: DinnerCard): DinnerTrail {
    const current = activeCard(trail)
    const readingResult = current.kind === "reading" && isReadingResult(card)
    const editable =
        current.kind === "problem" ||
        current.kind === "change" ||
        current.kind === "editor" ||
        current.kind === "detail" ||
        current.kind === "could-not-read"
    if (!readingResult && (!editable || current.kind !== card.kind)) return trail
    return trail.length === 1
        ? card.kind === "problem"
            ? [card]
            : trail
        : [trail[0], ...trail.slice(1, -1), card]
}

export const previousVotes = (trail: DinnerTrail): readonly SavedVote[] => [
    ...(trail[0].carried?.votes ?? []),
    ...trail.flatMap((card) => (card.kind === "objection" ? [card.vote] : []))
]

export function acceptedRules(trail: DinnerTrail) {
    const accepted = trail.flatMap((card, index) => {
        if (card.kind !== "read-back") return []
        const after = trail[index + 1]?.kind
        return after === "objection" || after === "earlier-groups" || after === "no-new-group"
            ? [card]
            : []
    })
    const first = trail[0].carried?.first ?? accepted[0]?.rule
    const latest = accepted.at(-1)
    return {
        first,
        latest,
        revised:
            first !== undefined &&
            latest !== undefined &&
            JSON.stringify(first) !== JSON.stringify(latest.rule)
    }
}

export const seenChecks = (trail: DinnerTrail): readonly Check[] =>
    previousVotes(trail).map(({ check }) => check)
