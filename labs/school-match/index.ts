/**
 * The school-match lab's public surface, plus how a rule becomes an invention.
 * Every rule runs on the same small sample market (four students, four schools),
 * so a result on screen can be checked by hand.
 */
import type { Measurement } from "../../engine/lab"
import type { Family } from "../../engine/recognition"
import type { MatchInvention } from "./arsenal"
import type { MatchFamilyId } from "./beats"
import { evaluateMatch } from "./evaluate"
import { galeShapley, nycMatch } from "./history"
import { blockingPairs, sampleMarket } from "./market"
import type { MatchRule } from "./rule"

export { arsenal, type MatchEvidence, type MatchInvention } from "./arsenal"
export { cruxFor, followUpCase, type MatchFamilyId, open, revealFor } from "./beats"
export { evaluateMatch } from "./evaluate"
export { galeShapley, nobel2012, nycMatch } from "./history"
export { type BlockingPair, blockingPairs, type Market, type Match, sampleMarket } from "./market"
export { createMatchRule, describeMatchRule, type MatchRule } from "./rule"

export const firstEra = galeShapley.year

export function createInvention(rule: MatchRule): MatchInvention {
    const sampleMatch = evaluateMatch(sampleMarket, rule)
    return {
        rule,
        sampleMatch,
        sampleBlockingPairs: blockingPairs(sampleMarket, sampleMatch)
    }
}

type MatchFamily = Family<MatchInvention> & {
    readonly id: MatchFamilyId
    readonly source: string
}

// Only five valid rules can be built, so each family reads the learner's two
// choices directly, and every valid rule lands in exactly one family.
export const families = [
    {
        id: "student-deferred",
        name: "Gale–Shapley deferred acceptance",
        by: galeShapley.by,
        year: galeShapley.year,
        source: galeShapley.source,
        matches: ({ rule }) => rule.proposer === "students" && rule.seats === "tentative"
    },
    {
        id: "school-deferred",
        name: "School-proposing deferred acceptance",
        by: galeShapley.by,
        year: galeShapley.year,
        source: galeShapley.source,
        matches: ({ rule }) => rule.proposer === "schools" && rule.seats === "tentative"
    },
    {
        id: "immediate-first",
        name: "First-choice-first (Boston) mechanism",
        by: nycMatch.by,
        year: nycMatch.year,
        source: nycMatch.source,
        matches: ({ rule }) => rule.seats === "locked" && rule.proposer !== "one-list"
    },
    {
        id: "serial-order",
        name: "Serial dictatorship",
        by: "Single-list assignment",
        year: nycMatch.year,
        source: nycMatch.source,
        matches: ({ rule }) => rule.proposer === "one-list"
    }
] as const satisfies readonly MatchFamily[]

export function measure(invention: MatchInvention): readonly Measurement[] {
    return [
        {
            id: "placed",
            label: "Students placed",
            value: Object.keys(invention.sampleMatch).length,
            unit: "of 4",
            better: "higher"
        },
        {
            id: "switches",
            label: "Pairs wishing to switch",
            value: invention.sampleBlockingPairs.length,
            unit: "",
            better: "lower"
        }
    ]
}
