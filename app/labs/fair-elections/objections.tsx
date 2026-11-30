import { useState } from "react"
import { BallotCards } from "@/components/stage/ballot-cards"
import { Button } from "@/components/ui/button"
import { pairwiseMatrix, type VotingRule, withoutCandidate } from "@/labs/fair-elections"
import type { Check } from "@/labs/fair-elections/checks"
import { CardHeading } from "./compose-rule"
import { electionCards } from "./count-frames"
import { VotingPlayback } from "./playback"
import { compareVote, type SavedVote } from "./saved-votes"
import { change, objection, problem } from "./script"
import type { DinnerCard, Verdict } from "./trail"

function preferences(election: Check["election"], favorite: string, other: string) {
    const count = pairwiseMatrix(election).get(favorite)?.get(other) ?? 0
    const total = election.groups.reduce((sum, group) => sum + group.count, 0)
    return { count, total }
}

export function VotingObjection({
    card,
    onJudge
}: {
    card: Extract<DinnerCard, { kind: "objection" }>
    onJudge?: (answer: Verdict) => void
}) {
    const { vote, opening } = card
    const { baseline, check } = vote
    const { election } = check
    const { before } = compareVote(baseline, vote)
    const winner = before.result.winner
    const favorite = before.kind === "condorcet-failure" ? before.expectedWinner : undefined
    const after = before.kind === "spoiler" ? before.withoutLoser?.winner : undefined
    const [ready, setReady] = useState(false)
    const sample =
        election.groups.reduce((sum, group) => sum + group.count, 0) > 100
            ? objection.reconstructed
            : objection.sample
    return (
        <>
            <CardHeading mood="found" speaks>
                {objection[opening]}
            </CardHeading>
            <VotingPlayback
                election={election}
                label={sample}
                rule={baseline}
                showSteps={false}
                onReady={onJudge ? setReady : undefined}
                finished={!onJudge}
            />
            {ready || !onJudge ? (
                <>
                    <p className="text-lg font-semibold">{objection.winner(winner)}</p>
                    {favorite ? (
                        <div className="grid gap-1 border-rule border-l-2 pl-3">
                            {[
                                winner,
                                ...election.candidates.filter(
                                    (place) => place !== winner && place !== favorite
                                )
                            ].map((place, index) => {
                                const { count, total } = preferences(election, favorite, place)
                                const line = index === 0 ? objection.prefer : objection.alsoPrefer
                                return <p key={place}>{line(favorite, place, count, total)}</p>
                            })}
                        </div>
                    ) : null}
                    {after && check.kind === "spoiler" ? (
                        <>
                            <p>{objection.spoiler(check.droppedLoser, winner, after)}</p>
                            <details>
                                <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                                    {objection.without(check.droppedLoser)}
                                </summary>
                                <BallotCards
                                    compact
                                    ballots={electionCards(
                                        withoutCandidate(election, check.droppedLoser)
                                    )}
                                />
                            </details>
                        </>
                    ) : null}
                    {onJudge ? (
                        <div className="grid gap-2">
                            <h3 className="editorial-sub">
                                {check.kind === "spoiler"
                                    ? objection.askSpoiler
                                    : objection.ask(winner)}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                <Button tone="quiet" onClick={() => onJudge("fair")}>
                                    {objection.fair}
                                </Button>
                                <Button tone="quiet" onClick={() => onJudge("unfair")}>
                                    {objection.unfair}
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </>
            ) : null}
        </>
    )
}

export function ObjectionVerdict({
    vote,
    answer,
    onChange,
    onKeep
}: {
    vote: SavedVote
    answer: Verdict
    onChange?: () => void
    onKeep?: () => void
}) {
    const { check, baseline } = vote
    const { before } = compareVote(baseline, vote)
    const winner = before.result.winner
    const favorite =
        before.kind === "condorcet-failure" ? (before.expectedWinner ?? winner) : winner
    const { count, total } = preferences(check.election, favorite, winner)
    const line =
        check.kind === "spoiler"
            ? answer === "fair"
                ? objection.yesSpoiler(check.droppedLoser)
                : objection.noSpoiler(check.droppedLoser)
            : answer === "fair"
              ? objection.yes(favorite, count, total)
              : objection.no(winner, favorite)
    return (
        <>
            <CardHeading mood="found" speaks>
                {line}
            </CardHeading>
            <p>{objection.keepGroup}</p>
            {onChange ? (
                <div className="flex flex-wrap gap-2">
                    <Button onClick={onChange}>{objection.change}</Button>
                    <Button tone="bare" onClick={onKeep}>
                        {objection.keep}
                    </Button>
                </div>
            ) : null}
        </>
    )
}

export function EarlierGroups({
    rule,
    votes,
    onTest
}: {
    rule: VotingRule
    votes: readonly SavedVote[]
    onTest?: () => void
}) {
    return (
        <>
            <CardHeading>{change.groups}</CardHeading>
            <ul className="grid gap-3">
                {votes.map((vote, index) => {
                    const { check } = vote
                    const { before, now } = compareVote(rule, vote)
                    const winner = before.result.winner
                    const favorite =
                        before.kind === "condorcet-failure" ? before.expectedWinner : undefined
                    const evidence = favorite
                        ? preferences(check.election, favorite, winner)
                        : undefined
                    return (
                        <li
                            key={JSON.stringify(check)}
                            className="grid gap-1 border-rule border-l-2 pl-3"
                        >
                            <p>
                                {change.comparison(
                                    index ? change.numberedGroup(index + 1) : change.firstGroup,
                                    winner,
                                    now.result.winner
                                )}
                                {favorite && evidence
                                    ? ` ${change.preferred(evidence.count, evidence.total, favorite)}`
                                    : null}
                            </p>
                            {now.kind === "spoiler" ? (
                                <p>
                                    {now.withoutLoser
                                        ? objection.spoiler(
                                              now.check.droppedLoser,
                                              now.result.winner,
                                              now.withoutLoser.winner
                                          )
                                        : change.nowWins(now.check.droppedLoser)}
                                </p>
                            ) : null}
                            <details>
                                <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                                    {change.showVotes}
                                </summary>
                                <BallotCards
                                    compact
                                    label={problem.ballots}
                                    ballots={electionCards(check.election)}
                                />
                            </details>
                        </li>
                    )
                })}
            </ul>
            {onTest ? (
                <Button className="justify-self-start" onClick={onTest}>
                    {change.tryMore}
                </Button>
            ) : null}
        </>
    )
}
