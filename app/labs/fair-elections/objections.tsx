import { useState } from "react"
import { AdversaryMark } from "@/components/stage/adversary"
import { Objection, PinnedChecks } from "@/components/stage/rule-evidence"
import { Button } from "@/components/ui/button"
import {
    arsenal,
    createInvention,
    dinnerObjection,
    type ParadoxEvidence,
    pairwiseMatrix,
    type VotingRule,
    withoutCandidate
} from "@/labs/fair-elections"
import { condorcetWinner } from "@/labs/fair-elections/ballots"
import {
    type Check,
    type CheckResult,
    checkFromObjection,
    runChecks
} from "@/labs/fair-elections/checks"
import { VotingPlayback } from "./playback"

export function checkKey(check: Check) {
    return JSON.stringify(check)
}

export function findObjection(
    rule: VotingRule,
    seen: readonly Check[]
): ParadoxEvidence | undefined {
    const invention = createInvention(rule)
    const keys = new Set(seen.map(checkKey))
    for (const technique of arsenal.techniques) {
        const attempt = technique.attempt(invention)
        if (attempt.kind === "broke") {
            const { evidence } = dinnerObjection(attempt.evidence)
            if (!keys.has(checkKey(checkFromObjection(evidence)))) return evidence
        }
    }
}

/** Labels state what happened on those ballots, never the property a fix would need. */
function checkLabel(check: Check) {
    const favorite =
        check.kind === "condorcet-failure" ? condorcetWinner(check.election) : undefined
    return check.kind === "condorcet-failure"
        ? `Most friends prefer ${favorite ?? "one place"} to each other place`
        : `Taking ${check.droppedLoser} off the list`
}

function checkEvidence(result: CheckResult) {
    const { winner } = result.result
    if (result.kind === "condorcet-failure") {
        return `Your rule picks ${winner}.`
    }
    const { droppedLoser } = result.check
    return result.withoutLoser
        ? `${winner} with ${droppedLoser}. ${result.withoutLoser.winner} without it.`
        : `${droppedLoser} wins this time, so the check doesn’t apply.`
}

export function VotingChecks({ rule, checks }: { rule: VotingRule; checks: readonly Check[] }) {
    return (
        <PinnedChecks
            checks={runChecks(rule, checks).map((result) => ({
                id: checkKey(result.check),
                label: checkLabel(result.check),
                passed: result.passed,
                evidence: checkEvidence(result)
            }))}
        />
    )
}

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
