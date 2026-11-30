import { useState } from "react"
import { Objection } from "@/components/stage/rule-evidence"
import { Button } from "@/components/ui/button"
import {
    type ParadoxEvidence,
    pairwiseMatrix,
    type VotingRule,
    withoutCandidate
} from "@/labs/fair-elections"
import { VotingPlayback } from "./playback"

/** Plain counts a person can check on the cards above, not a named comparison method. */
function CompareEachPlace({
    evidence
}: {
    evidence: Extract<ParadoxEvidence, { kind: "condorcet-failure" }>
}) {
    const place = evidence.condorcetWinner
    const matrix = pairwiseMatrix(evidence.election)
    const total = evidence.election.groups.reduce((sum, group) => sum + group.count, 0)
    return (
        <div className="grid gap-1 border-rule border-l-2 pl-3">
            {evidence.election.candidates
                .filter((other) => other !== place)
                .map((other) => (
                    <p key={other}>
                        {matrix.get(place)?.get(other)} of these {total} friends prefer {place} to{" "}
                        {other}.
                    </p>
                ))}
        </div>
    )
}

export function VotingObjection({
    rule,
    objection,
    onJudge,
    judged
}: {
    rule: VotingRule
    objection: ParadoxEvidence
    onJudge: () => void
    judged: boolean
}) {
    const [ready, setReady] = useState(false)
    const [secondReady, setSecondReady] = useState(false)
    const spoiler = objection.kind === "spoiler"
    return (
        <Objection
            judgment={
                ready && (!spoiler || secondReady) && !judged ? (
                    <div>
                        {spoiler && (
                            <p className="mb-3 border-rule border-l-2 pl-3 font-semibold">
                                With {objection.droppedLoser} on the list, your rule picks{" "}
                                {objection.originalWinner}. Without it, {objection.newWinner}.
                            </p>
                        )}
                        <h2 className="editorial-sub">Is that fair?</h2>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Button tone="quiet" onClick={onJudge}>
                                It seems fair
                            </Button>
                            <Button tone="quiet" onClick={onJudge}>
                                It seems unfair
                            </Button>
                        </div>
                    </div>
                ) : null
            }
        >
            <VotingPlayback
                election={objection.election}
                label={
                    spoiler
                        ? "Example votes from a different group, with all the places"
                        : "Example votes from a different group of friends"
                }
                rule={rule}
                onReady={setReady}
                showSteps={false}
            />
            {spoiler ? (
                <VotingPlayback
                    election={withoutCandidate(objection.election, objection.droppedLoser)}
                    label={`The same votes without ${objection.droppedLoser}`}
                    rule={rule}
                    onReady={setSecondReady}
                    showSteps={false}
                />
            ) : ready || judged ? (
                <CompareEachPlace evidence={objection} />
            ) : null}
        </Objection>
    )
}
