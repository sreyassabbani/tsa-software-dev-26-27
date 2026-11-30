import { useState } from "react"
import { AdversaryMark } from "@/components/stage/adversary"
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
            <p className="font-semibold">Your rule picks {evidence.ruleWinner}.</p>
            {evidence.election.candidates
                .filter((other) => other !== place)
                .map((other) => (
                    <p key={other}>
                        {matrix.get(place)?.get(other)} of these {total} friends would rather have{" "}
                        {place} than {other}.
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
            evidence={
                judged ? (
                    <p className="border-rule border-l-2 pl-3">
                        {spoiler
                            ? `${objection.droppedLoser} was losing. Taking it off the same ballots changed the winner from ${objection.originalWinner} to ${objection.newWinner}.`
                            : `More friends would rather have ${objection.condorcetWinner} than any other single place, yet your count gives dinner to ${objection.ruleWinner}.`}
                    </p>
                ) : null
            }
        >
            <div className="flex items-center gap-2 text-sm text-ink-soft">
                <AdversaryMark size={20} />
                <p>Try your rule on these ballots.</p>
            </div>
            <VotingPlayback
                election={objection.election}
                label={spoiler ? "Sample ballots · all places" : "Sample ballots"}
                rule={rule}
                onReady={setReady}
                showSteps={false}
            />
            {spoiler ? (
                <VotingPlayback
                    election={withoutCandidate(objection.election, objection.droppedLoser)}
                    label={`Same sample ballots without ${objection.droppedLoser}`}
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
