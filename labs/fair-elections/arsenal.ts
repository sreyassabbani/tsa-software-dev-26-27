import { createArsenal, type Technique } from "../../engine/adversary"
import { firstFailing } from "../../engine/search"
import { condorcetWinner, type Election, withoutCandidate } from "./ballots"
import { searchElections } from "./elections"
import { evaluateRule } from "./evaluate"
import { arrow, condorcet } from "./history"
import type { VotingRule } from "./rule"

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

// Shown before the reveal, so the attacker is described without naming a method.
const condorcetTechnique = {
    ...condorcet,
    by: "Paris",
    when: "1785",
    id: "condorcet-paradox",
    name: "a one-on-one check",
    attempt(invention) {
        const found = firstFailing(searchElections, ({ election }) => {
            const cw = condorcetWinner(election)
            return cw !== undefined && evaluateRule(election, invention.rule).winner !== cw
        })
        if (found.kind === "none") return { kind: "held" }
        const { name, election } = found.failing
        return {
            kind: "broke",
            evidence: {
                kind: "condorcet-failure",
                electionName: name,
                election,
                condorcetWinner: condorcetWinner(election) as string,
                ruleWinner: evaluateRule(election, invention.rule).winner,
                checked: found.checked
            }
        }
    }
} satisfies Technique<ElectionInvention, ParadoxEvidence>

/** The first losing candidate whose removal changes who wins. */
function spoilerIn(election: Election, rule: VotingRule) {
    const originalWinner = evaluateRule(election, rule).winner
    for (const droppedLoser of election.candidates) {
        if (droppedLoser === originalWinner) continue
        const newWinner = evaluateRule(withoutCandidate(election, droppedLoser), rule).winner
        if (newWinner !== originalWinner) return { originalWinner, droppedLoser, newWinner }
    }
}

const arrowSpoilerTechnique = {
    ...arrow,
    id: "arrow-spoiler",
    name: "a drop-a-loser check",
    attempt(invention) {
        const found = firstFailing(
            searchElections,
            ({ election }) => spoilerIn(election, invention.rule) !== undefined
        )
        if (found.kind === "none") return { kind: "held" }
        const { name, election } = found.failing
        const spoiler = spoilerIn(election, invention.rule) as NonNullable<
            ReturnType<typeof spoilerIn>
        >
        return {
            kind: "broke",
            evidence: {
                kind: "spoiler",
                electionName: name,
                election,
                ...spoiler,
                checked: found.checked
            }
        }
    }
} satisfies Technique<ElectionInvention, ParadoxEvidence>

export const arsenal = createArsenal<ElectionInvention, ParadoxEvidence>([
    condorcetTechnique,
    arrowSpoilerTechnique
])
