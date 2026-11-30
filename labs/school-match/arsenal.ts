import { createArsenal, type Technique } from "../../engine/adversary"
import { evaluateMatch } from "./evaluate"
import { galeShapley, nycMatch } from "./history"
import {
    type BlockingPair,
    blockingPairs,
    type Market,
    type Match,
    type SchoolId,
    type StudentId,
    sampleMarket
} from "./market"
import type { MatchRule } from "./rule"

export type MatchInvention = {
    readonly rule: MatchRule
    readonly sampleMatch: Match
    readonly sampleBlockingPairs: readonly BlockingPair[]
}

export type MatchEvidence =
    | {
          readonly kind: "blocking-pair"
          readonly market: Market
          readonly match: Match
          readonly pair: BlockingPair
      }
    | {
          readonly kind: "manipulation"
          readonly market: Market
          readonly student: StudentId
          readonly honestSchool: SchoolId
          readonly liedList: readonly SchoolId[]
          readonly liedSchool: SchoolId
      }

const manipulationMarket: Market = {
    students: ["Aria", "Ben", "Cleo"],
    schools: ["Pine", "Lake", "Hill"],
    studentPrefs: {
        Aria: ["Pine", "Lake", "Hill"],
        Ben: ["Lake", "Pine", "Hill"],
        Cleo: ["Pine", "Hill", "Lake"]
    },
    schoolPrefs: {
        Pine: ["Ben", "Aria", "Cleo"],
        Lake: ["Aria", "Ben", "Cleo"],
        Hill: ["Aria", "Ben", "Cleo"]
    }
}

const immediateLockMarket: Market = {
    students: ["Aria", "Ben", "Cleo"],
    schools: ["Pine", "Lake", "Hill"],
    studentPrefs: {
        Aria: ["Pine", "Lake", "Hill"],
        Ben: ["Pine", "Lake", "Hill"],
        Cleo: ["Lake", "Pine", "Hill"]
    },
    schoolPrefs: {
        Pine: ["Ben", "Aria", "Cleo"],
        Lake: ["Aria", "Cleo", "Ben"],
        Hill: ["Aria", "Ben", "Cleo"]
    }
}

const candidateMarkets: readonly Market[] = [sampleMarket, immediateLockMarket, manipulationMarket]

function permutations<T>(items: readonly T[]): readonly (readonly T[])[] {
    if (items.length <= 1) return [items]
    const out: T[][] = []
    for (let i = 0; i < items.length; i++) {
        const rest = [...items.slice(0, i), ...items.slice(i + 1)]
        for (const sub of permutations(rest)) out.push([items[i] as T, ...sub])
    }
    return out
}

/** Checks whether any single student gets a higher-ranked school by submitting a different list. */
export function findManipulation(market: Market, rule: MatchRule) {
    const honestMatch = evaluateMatch(market, rule)
    for (const student of market.students) {
        const honestPrefs = market.studentPrefs[student] ?? []
        const honestSchool = honestMatch[student]
        if (!honestSchool) continue
        const honestRank = honestPrefs.indexOf(honestSchool)
        for (const liedList of permutations(honestPrefs)) {
            const liedMarket: Market = {
                ...market,
                studentPrefs: { ...market.studentPrefs, [student]: liedList }
            }
            const liedSchool = evaluateMatch(liedMarket, rule)[student]
            if (liedSchool && honestPrefs.indexOf(liedSchool) < honestRank) {
                return { student, honestSchool, liedList, liedSchool }
            }
        }
    }
    return undefined
}

const blockingPairTechnique: Technique<MatchInvention, MatchEvidence> = {
    ...galeShapley,
    id: "blocking-pair",
    name: "Two who’d rather switch",
    attempt({ rule }) {
        for (const market of candidateMarkets) {
            const match = evaluateMatch(market, rule)
            const [pair] = blockingPairs(market, match)
            if (pair) {
                return { kind: "broke", evidence: { kind: "blocking-pair", market, match, pair } }
            }
        }
        return { kind: "held" }
    }
}

const manipulationTechnique: Technique<MatchInvention, MatchEvidence> = {
    ...nycMatch,
    id: "truthful-ranking",
    name: "Ranking out of order to win",
    attempt({ rule }) {
        for (const market of candidateMarkets) {
            const found = findManipulation(market, rule)
            if (found) {
                return {
                    kind: "broke",
                    evidence: { kind: "manipulation", market, ...found }
                }
            }
        }
        return { kind: "held" }
    }
}

export const arsenal = createArsenal<MatchInvention, MatchEvidence>([
    blockingPairTechnique,
    manipulationTechnique
])
