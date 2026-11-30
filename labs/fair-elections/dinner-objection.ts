import type { ParadoxEvidence } from "./arsenal"
import type { Election } from "./ballots"
import { dinnerPlaces, type Friend, friends } from "./dinner"

/** Labels preserve alphabetical order so tie-breaking has the same result. */
export function dinnerObjection(evidence: ParadoxEvidence): {
    readonly evidence: ParadoxEvidence
    readonly friends: readonly Friend[]
} {
    const candidates = [...evidence.election.candidates].sort()
    if (candidates.length !== dinnerPlaces.length) throw new RangeError("dinner needs three places")
    const labels = new Map(candidates.map((candidate, i) => [candidate, dinnerPlaces[i] as string]))
    const label = (candidate: string) => {
        const result = labels.get(candidate)
        if (result === undefined) throw new RangeError("unknown candidate")
        return result
    }
    const election: Election = {
        candidates: evidence.election.candidates.map(label),
        groups: evidence.election.groups.map(({ ranking, count }) => ({
            ranking: ranking.map(label),
            count
        }))
    }
    const ballots = election.groups.flatMap(({ ranking, count }) =>
        Array.from({ length: count }, () => ranking)
    )
    const named = ballots.map((ranking, i) => ({
        name: friends[i]?.name ?? `Friend ${i + 1}`,
        ranking
    }))
    const translated: ParadoxEvidence =
        evidence.kind === "spoiler"
            ? {
                  ...evidence,
                  election,
                  originalWinner: label(evidence.originalWinner),
                  droppedLoser: label(evidence.droppedLoser),
                  newWinner: label(evidence.newWinner)
              }
            : {
                  ...evidence,
                  election,
                  condorcetWinner: label(evidence.condorcetWinner),
                  ruleWinner: label(evidence.ruleWinner)
              }
    return { evidence: translated, friends: named }
}
