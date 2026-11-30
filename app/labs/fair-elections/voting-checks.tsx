import { BallotCards } from "@/components/stage/ballot-cards"
import { PinnedChecks } from "@/components/stage/rule-evidence"
import {
    behaviorKey,
    pairwiseMatrix,
    type VotingRule,
    withoutCandidate
} from "@/labs/fair-elections"
import type { CheckResult } from "@/labs/fair-elections/checks"
import { electionCards } from "./count-frames"
import { checkKey, compareVote, type SavedVote } from "./saved-votes"

function FriendsPreference({ result }: { result: CheckResult }) {
    const { election } = result.check
    const total = election.groups.reduce((sum, group) => sum + group.count, 0)
    if (result.kind === "spoiler") {
        return (
            <p>
                These {total} friends ask whether taking {result.check.droppedLoser} off the menu
                changes who wins.
            </p>
        )
    }
    const favorite = result.expectedWinner
    if (!favorite) return null
    const matrix = pairwiseMatrix(election)
    return (
        <p>
            {election.candidates
                .filter((place) => place !== favorite)
                .map((place) => (
                    <span key={place} className="block">
                        {matrix.get(favorite)?.get(place)} of these {total} friends prefer{" "}
                        {favorite} to {place}.
                    </span>
                ))}
        </p>
    )
}

function Pick({ result }: { result: CheckResult }) {
    return (
        <>
            <strong>{result.result.winner}</strong>
            {result.kind === "spoiler" && result.withoutLoser ? (
                <span className="block">
                    {result.withoutLoser.winner} without {result.check.droppedLoser}
                </span>
            ) : null}
        </>
    )
}

export function VotingChecks({ rule, votes }: { rule: VotingRule; votes: readonly SavedVote[] }) {
    return (
        <PinnedChecks
            checks={votes.map((vote) => {
                const { check } = vote
                const { before, now } = compareVote(rule, vote)
                const changed = behaviorKey(rule) !== behaviorKey(vote.baseline)
                const stillApplies = now.kind !== "spoiler" || now.withoutLoser !== undefined
                const total = check.election.groups.reduce((sum, group) => sum + group.count, 0)
                return {
                    id: checkKey(check),
                    label: `${total} friends choosing dinner`,
                    status: !stillApplies ? "irrelevant" : now.passed ? "same" : "different",
                    evidence: (
                        <div className="grid gap-2">
                            <FriendsPreference result={now} />
                            {changed ? (
                                <dl className="grid grid-cols-2 gap-2">
                                    <div className="rounded-tile bg-paper-deep p-2">
                                        <dt>Before the change</dt>
                                        <dd className="text-ink">
                                            <Pick result={before} />
                                        </dd>
                                    </div>
                                    <div className="rounded-tile bg-paper-deep p-2">
                                        <dt>With your rule now</dt>
                                        <dd className="text-ink">
                                            <Pick result={now} />
                                        </dd>
                                    </div>
                                </dl>
                            ) : (
                                <p>
                                    Your rule picks <Pick result={now} />
                                </p>
                            )}
                            {!stillApplies && now.kind === "spoiler" ? (
                                <p>
                                    {now.check.droppedLoser} now wins, so taking it off would remove
                                    the winner.
                                </p>
                            ) : null}
                        </div>
                    ),
                    votes: (
                        <div className="grid gap-3">
                            <BallotCards
                                compact
                                label="Example votes. 1 is each friend’s favorite."
                                ballots={electionCards(check.election)}
                            />
                            {check.kind === "spoiler" ? (
                                <BallotCards
                                    compact
                                    label={`The same votes without ${check.droppedLoser}`}
                                    ballots={electionCards(
                                        withoutCandidate(check.election, check.droppedLoser)
                                    )}
                                />
                            ) : null}
                        </div>
                    )
                }
            })}
        />
    )
}
