/**
 * The grammar a learner's own words are turned into: a few steps applied in order
 * to the message's letters. It is plain data, so it can be stored, sent to a worker
 * and written by a translator. It only becomes a `Rule` through `createRule`.
 */
import type { HomophonicSpread } from "./homophonic"

/** How far one letter moves forward in the alphabet. Numbers are 0 to 25. */
export type Amount =
    | { readonly kind: "fixed"; readonly by: number }
    /** The letter at 0-based place `i` moves `start + step * i`. */
    | {
          readonly kind: "position"
          readonly from: "message" | "word"
          readonly start: number
          readonly step: number
      }
    /**
     * A moves 0, B moves 1, and so on. After the keyword: the keyword again, or the
     * letters this step receives, or the letters this step has already written.
     */
    | {
          readonly kind: "keyword"
          readonly keyword: string
          readonly after: "repeat" | "message" | "scrambled"
      }
    /** Random letters supplied at the edge, at least as many as the step receives. */
    | { readonly kind: "pad"; readonly key: string }

export type Replacement = { readonly from: string; readonly to: string }

export type RuleStep =
    /** Letters not listed stay as they are. `to` is a letter, a symbol or up to two digits. */
    | { readonly kind: "replace"; readonly table: readonly Replacement[] }
    | { readonly kind: "move"; readonly amount: Amount }
    | { readonly kind: "reverse"; readonly unit: "message" | "word" }
    /** Written in rows of this many letters, then read down the columns. */
    | { readonly kind: "columns"; readonly columns: number }
    /** One extra letter after every `every` letters, taken from `letters` in turn. */
    | { readonly kind: "decoys"; readonly every: number; readonly letters: string }
    /** A fixed table of two-digit numbers, with more of them for common letters. */
    | { readonly kind: "several-symbols"; readonly spread: HomophonicSpread }

declare const checkedRule: unique symbol

/** A validated rule. The mark exists only for the type checker. */
export type Rule = { readonly steps: readonly RuleStep[] } & { readonly [checkedRule]: true }

export const ruleLimits = {
    steps: 6,
    keyword: 32,
    columns: { min: 2, max: 12 },
    decoyEvery: { min: 1, max: 8 },
    decoyLetters: 6,
    decoySteps: 2
} as const

/** Symbols can't be moved or replaced again, so a step that writes them must be last. */
export function writesSymbols(step: RuleStep): boolean {
    return (
        step.kind === "several-symbols" ||
        (step.kind === "replace" && step.table.some(({ to }) => !/^[A-Z]$/.test(to)))
    )
}
