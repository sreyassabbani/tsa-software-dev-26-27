import type { TranslateResult } from "@/app/translator/client"
import { createInvention, type QrRule } from "@/labs/torn-qr"
import { type Smudge, sampleMessage, smudgeKey } from "@/labs/torn-qr/smudge"
import type { SmudgeSearch } from "@/labs/torn-qr/smudge-search"
import type { Draft } from "./draft"

export type Authored = { rule: QrRule; sentence: string; via: "words" | "hand" }
export type Input = { sentence: string; rule?: QrRule }
export type Stuck =
    | Exclude<TranslateResult<"torn-qr">, { kind: "readings" }>
    | { kind: "same" }
    | { kind: "collision"; first: string; second: string; sent: string }
export type SearchResult = SmudgeSearch

export type Card =
    | ({ kind: "opening" | "words" } & Input)
    | ({ kind: "hand"; draft?: Draft } & Input)
    | ({ kind: "stuck"; problem: Stuck } & Input)
    | ({ kind: "choices"; rules: readonly QrRule[] } & Input)
    | { kind: "run"; author: Authored; spots: readonly number[]; saved: readonly Smudge[] }
    | { kind: "rerun" | "search" | "history" | "life"; author: Authored }
    | { kind: "snag"; author: Authored; result: SearchResult }
    | { kind: "finish"; author: Authored; spot: number }

export type TrailCards = readonly [Card, ...Card[]]

export const firstCard: Card = { kind: "opening", sentence: "" }
export const cleanExample: Smudge = { message: sampleMessage, spots: [] }

export function makeInvention(author: Authored) {
    const made = createInvention(author.rule)
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.invention
}

export type Earlier = { kind: "original" | "own" | "snag"; example: Smudge }

export function ownSmudges(card: Extract<Card, { kind: "run" }>): readonly Smudge[] {
    if (!card.spots.length) return card.saved
    const current = { message: sampleMessage, spots: card.spots }
    return card.saved.some((saved) => smudgeKey(saved) === smudgeKey(current))
        ? card.saved
        : [...card.saved, current]
}

/** A scratch can turn up again; each physical case needs to be replayed only once. */
export function earlierCases(cards: readonly Card[]): readonly Earlier[] {
    const seen = new Map<string, Earlier>()
    const keep = (kind: Earlier["kind"], example: Smudge) => {
        const key = smudgeKey(example)
        if (!seen.has(key)) seen.set(key, { kind, example })
    }
    for (const card of cards) {
        if (card.kind === "run") {
            keep("original", cleanExample)
            for (const example of ownSmudges(card)) keep("own", example)
        }
        if (card.kind === "snag" && card.result.kind === "broken") keep("snag", card.result.example)
    }
    return [...seen.values()]
}

export function earlierAuthors(cards: readonly Card[]) {
    return cards.flatMap((card) => (card.kind === "run" ? [card.author] : []))
}
