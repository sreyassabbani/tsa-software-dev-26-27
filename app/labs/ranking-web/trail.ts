import type { HintReply } from "@/app/translator/hint"
import type { RankDetailKey, RankRule, WebCaseId } from "@/labs/ranking-web"

export type SearchWriting = {
    readonly way: "words" | "steps"
    readonly text: string
    readonly linkWeight?: RankRule["linkWeight"]
    readonly randomJump?: boolean
    readonly gutPick?: string
}

export type AuthoredSearch = {
    readonly writing: SearchWriting
    readonly rule: RankRule
}

export type SearchCard =
    | { readonly kind: "problem"; readonly writing: SearchWriting }
    | { readonly kind: "editor"; readonly writing: SearchWriting }
    | { readonly kind: "change"; readonly writing: SearchWriting }
    | { readonly kind: "reading"; readonly writing: SearchWriting; readonly detail?: RankDetailKey }
    | {
          readonly kind: "detail"
          readonly writing: SearchWriting
          readonly detail: RankDetailKey
          readonly answer?: string
      }
    | {
          readonly kind: "compare"
          readonly writing: SearchWriting
          readonly rules: readonly [RankRule, RankRule, ...RankRule[]]
      }
    | {
          readonly kind: "could-not-read"
          readonly writing: SearchWriting
          readonly reason:
              | "offline"
              | "timeout"
              | "no-model"
              | "error"
              | "named-method"
              | "unsupported"
              | "stuck"
          readonly sentence: string
          readonly help?: HintReply | { readonly kind: "pending" }
      }
    | ({ readonly kind: "read-back" } & AuthoredSearch)
    | {
          readonly kind: "attack"
          readonly caseId: "spam-ring" | "closed-loop"
          readonly fixedEarlier: boolean
          readonly rule: RankRule
          readonly priorCases: readonly WebCaseId[]
      }
    | {
          readonly kind: "held"
          readonly rule: RankRule
          readonly priorCases: readonly WebCaseId[]
      }
    | ({ readonly kind: "reveal" } & AuthoredSearch)
    | ({ readonly kind: "real-world" } & AuthoredSearch)

export type SearchTrail = readonly [Extract<SearchCard, { kind: "problem" }>, ...SearchCard[]]

const allowedNext: Record<SearchCard["kind"], readonly SearchCard["kind"][]> = {
    problem: ["reading", "editor", "could-not-read"],
    editor: ["reading", "editor", "read-back", "could-not-read"],
    change: ["reading", "editor", "read-back", "could-not-read"],
    reading: [],
    detail: ["reading", "editor"],
    compare: ["read-back"],
    "could-not-read": ["reading", "editor"],
    "read-back": ["change", "attack", "held"],
    attack: ["change"],
    held: ["reveal"],
    reveal: ["real-world"],
    "real-world": []
}

function isReadingResult(card: SearchCard) {
    return (
        card.kind === "detail" ||
        card.kind === "compare" ||
        card.kind === "could-not-read" ||
        card.kind === "read-back"
    )
}

export const activeCard = (trail: SearchTrail) => trail.at(-1) ?? trail[0]

export function appendCard(trail: SearchTrail, card: SearchCard): SearchTrail {
    return allowedNext[activeCard(trail).kind].includes(card.kind) ? [...trail, card] : trail
}

export function reviseCard(trail: SearchTrail, card: SearchCard): SearchTrail {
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

export function seenCaseIds(trail: SearchTrail): readonly WebCaseId[] {
    const ids: WebCaseId[] = ["sample"]
    for (const card of trail) {
        if (card.kind === "attack" && !ids.includes(card.caseId)) ids.push(card.caseId)
    }
    return ids
}

export function acceptedRules(trail: SearchTrail): {
    readonly first?: RankRule
    readonly latest?: AuthoredSearch
} {
    const readBacks = trail.filter(
        (card): card is Extract<SearchCard, { kind: "read-back" }> => card.kind === "read-back"
    )
    const latest = readBacks.at(-1)
    return { first: readBacks[0]?.rule, latest }
}
