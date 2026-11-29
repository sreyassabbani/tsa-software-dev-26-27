import { createArsenal, type Technique } from "../../engine/adversary"
import { firstFailing } from "../../engine/search"
import { BURLINGTON_FINALISTS } from "./burlington"
import { arrow, condorcet } from "./history"
import {
    condorcetWinner,
    type Election,
    evaluateRule,
    type VotingRule,
    withoutCandidate
} from "./rules"

export type ElectionInvention = {
    readonly rule: VotingRule
    readonly burlingtonWinner: string
}

export type ParadoxEvidence =
    | {
          readonly kind: "condorcet-failure"
          readonly electionName: string
          readonly election: Election
          readonly condorcetWinner: string
          readonly ruleWinner: string
          readonly checked: number
      }
    | {
          readonly kind: "spoiler"
          readonly electionName: string
          readonly election: Election
          readonly originalWinner: string
          readonly droppedLoser: string
          readonly newWinner: string
          readonly checked: number
      }

const PERMS_3: readonly (readonly [string, string, string])[] = [
    ["A", "B", "C"],
    ["A", "C", "B"],
    ["B", "A", "C"],
    ["B", "C", "A"],
    ["C", "A", "B"],
    ["C", "B", "A"]
]

/** Generates small 3-candidate elections (5 to 11 ballots) smallest-first for paradox search. */
function* smallElections(): Generator<{ readonly name: string; readonly election: Election }> {
    // 1. Classic 5-ballot majority vs Borda case
    yield {
        name: "election with 5 voters",
        election: {
            candidates: ["A", "B", "C"],
            groups: [
                { ranking: ["A", "B", "C"], count: 3 },
                { ranking: ["B", "C", "A"], count: 2 }
            ]
        }
    }
    // 2. Classic 7-ballot Condorcet vs plurality / approval case
    yield {
        name: "election with 7 voters",
        election: {
            candidates: ["A", "B", "C"],
            groups: [
                { ranking: ["A", "B", "C"], count: 3 },
                { ranking: ["B", "C", "A"], count: 2 },
                { ranking: ["C", "B", "A"], count: 2 }
            ]
        }
    }
    // 3. The 9-ballot school-paper case from docs/lesson-design.md
    yield {
        name: "election with 9 voters",
        election: {
            candidates: ["Mara", "Jo", "Kit"],
            groups: [
                { ranking: ["Mara", "Jo", "Kit"], count: 4 },
                { ranking: ["Jo", "Kit", "Mara"], count: 3 },
                { ranking: ["Kit", "Jo", "Mara"], count: 2 }
            ]
        }
    }
    // 4. 9-voter center-squeeze election (breaks IRV, Plurality, Approval)
    yield {
        name: "election with 9 voters",
        election: {
            candidates: ["A", "B", "C"],
            groups: [
                { ranking: ["A", "B", "C"], count: 4 },
                { ranking: ["C", "B", "A"], count: 3 },
                { ranking: ["B", "C", "A"], count: 2 }
            ]
        }
    }
    // 5. 11-voter Condorcet cycle + spoiler (breaks Condorcet/Copeland under IIA!)
    yield {
        name: "election with 11 voters",
        election: {
            candidates: ["A", "B", "C"],
            groups: [
                { ranking: ["A", "B", "C"], count: 4 },
                { ranking: ["B", "C", "A"], count: 4 },
                { ranking: ["C", "A", "B"], count: 3 }
            ]
        }
    }
    // 6. Real Burlington 2009 finalists
    yield { name: "Burlington 2009 race", election: BURLINGTON_FINALISTS }
    // 7. Systematic small 3-group elections over PERMS_3
    for (let i = 0; i < PERMS_3.length; i++) {
        for (let j = i + 1; j < PERMS_3.length; j++) {
            for (let k = j + 1; k < PERMS_3.length; k++) {
                yield {
                    name: "election with 9 voters",
                    election: {
                        candidates: ["A", "B", "C"],
                        groups: [
                            { ranking: PERMS_3[i] as readonly string[], count: 4 },
                            { ranking: PERMS_3[j] as readonly string[], count: 3 },
                            { ranking: PERMS_3[k] as readonly string[], count: 2 }
                        ]
                    }
                }
            }
        }
    }
}

const condorcetTechnique = {
    ...condorcet,
    id: "condorcet-paradox",
    name: "Someone beats everyone but loses",
    attempt(invention) {
        const found = firstFailing(smallElections(), ({ election }) => {
            const cw = condorcetWinner(election)
            if (!cw) return false
            return evaluateRule(election, invention.rule).winner !== cw
        })
        if (found.kind === "none") return { kind: "held" }
        const { name, election } = found.failing
        const cw = condorcetWinner(election) as string
        const rw = evaluateRule(election, invention.rule).winner
        return {
            kind: "broke",
            evidence: {
                kind: "condorcet-failure",
                electionName: name,
                election,
                condorcetWinner: cw,
                ruleWinner: rw,
                checked: found.checked
            }
        }
    }
} satisfies Technique<ElectionInvention, ParadoxEvidence> & typeof condorcet

const arrowSpoilerTechnique = {
    ...arrow,
    id: "arrow-spoiler",
    name: "A losing candidate changes the winner",
    attempt(invention) {
        const found = firstFailing(smallElections(), ({ election }) => {
            const original = evaluateRule(election, invention.rule).winner
            for (const cand of election.candidates) {
                if (cand === original) continue
                const reduced = withoutCandidate(election, cand)
                const afterDrop = evaluateRule(reduced, invention.rule).winner
                if (afterDrop !== original) return true
            }
            return false
        })
        if (found.kind === "none") return { kind: "held" }
        const { name, election } = found.failing
        const original = evaluateRule(election, invention.rule).winner
        for (const cand of election.candidates) {
            if (cand === original) continue
            const afterDrop = evaluateRule(withoutCandidate(election, cand), invention.rule).winner
            if (afterDrop !== original) {
                return {
                    kind: "broke",
                    evidence: {
                        kind: "spoiler",
                        electionName: name,
                        election,
                        originalWinner: original,
                        droppedLoser: cand,
                        newWinner: afterDrop,
                        checked: found.checked
                    }
                }
            }
        }
        return { kind: "held" }
    }
} satisfies Technique<ElectionInvention, ParadoxEvidence> & typeof arrow

export const arsenal = createArsenal<ElectionInvention, ParadoxEvidence>([
    condorcetTechnique,
    arrowSpoilerTechnique
])
