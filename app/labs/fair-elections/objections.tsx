import { ArrowRight, CircleCheck, CircleX, ThumbsDown, ThumbsUp } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { CrossedOutPlace, RankedBallot } from "@/components/icons/voting"
import { BallotCards } from "@/components/stage/ballot-cards"
import { Button } from "@/components/ui/button"
import { pairwiseMatrix, type VotingRule, withoutCandidate } from "@/labs/fair-elections"
import type { Check } from "@/labs/fair-elections/checks"
import { CardHeading } from "./compose-rule"
import { electionCards } from "./count-frames"
import { EvidenceSummary } from "./evidence-summary"
import { VotingPlayback } from "./playback"
import { compareVote, type SavedVote } from "./saved-votes"
import { change, objection, playback, problem } from "./script"
import type { DinnerCard, Verdict } from "./trail"

function preferences(election: Check["election"], favorite: string, other: string) {
    const count = pairwiseMatrix(election).get(favorite)?.get(other) ?? 0
    const total = election.groups.reduce((sum, group) => sum + group.count, 0)
    return { count, total }
}

const ballotLabel = (election: Check["election"]) =>
    election.groups.reduce((sum, group) => sum + group.count, 0) > 100
        ? objection.reconstructed
        : problem.ballots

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
    const evidence = useRef<HTMLDivElement>(null)
    useEffect(() => {
        if (!ready) return
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
        evidence.current?.scrollIntoView({
            block: "nearest",
            behavior: reduced ? "auto" : "smooth"
        })
    }, [ready])
    const sample = ballotLabel(election)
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
                <div ref={evidence} className="dinner-evidence" aria-live="polite">
                    <p className="dinner-result font-semibold">{objection.winner(winner)}</p>
                    {favorite ? (
                        <ul className="dinner-preferences">
                            {[
                                winner,
                                ...election.candidates.filter(
                                    (place) => place !== winner && place !== favorite
                                )
                            ].map((place) => {
                                const { count, total } = preferences(election, favorite, place)
                                return (
                                    <li key={place}>
                                        <strong className="font-mono" aria-hidden="true">
                                            {count}/{total}
                                        </strong>
                                        <span className="sr-only">
                                            {objection.prefer(favorite, place, count, total)}
                                        </span>
                                        <span aria-hidden="true">
                                            {objection.alsoPrefer(favorite, place)}
                                        </span>
                                    </li>
                                )
                            })}
                        </ul>
                    ) : null}
                    {after && check.kind === "spoiler" ? (
                        <>
                            <p>{objection.spoiler(check.droppedLoser, winner, after)}</p>
                            <details>
                                <EvidenceSummary
                                    icon={CrossedOutPlace}
                                    label={check.droppedLoser}
                                    name={objection.without(check.droppedLoser)}
                                />
                                <BallotCards
                                    compact
                                    label={sample}
                                    favoriteLabel={playback.favorite}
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
                                    <ThumbsUp
                                        size={17}
                                        className="dinner-owner-icon"
                                        aria-hidden="true"
                                    />
                                    {objection.fair}
                                </Button>
                                <Button tone="quiet" onClick={() => onJudge("unfair")}>
                                    <ThumbsDown
                                        size={17}
                                        className="dinner-owner-icon"
                                        aria-hidden="true"
                                    />
                                    {objection.unfair}
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </div>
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
                {votes.map((vote) => {
                    const { check } = vote
                    const { before, now } = compareVote(rule, vote)
                    const winner = before.result.winner
                    const favorite =
                        before.kind === "condorcet-failure" ? before.expectedWinner : undefined
                    const evidence = favorite
                        ? preferences(check.election, favorite, winner)
                        : undefined
                    const StatusIcon = now.passed ? CircleCheck : CircleX
                    const status = now.passed ? change.fixed : change.stillBroken
                    return (
                        <li
                            key={JSON.stringify(check)}
                            className="grid gap-1 border-rule border-l-2 pl-3"
                        >
                            <p className="flex items-center gap-2 font-semibold">
                                <span className="sr-only">
                                    {status}. {change.comparison(winner, now.result.winner)}
                                </span>
                                <StatusIcon
                                    aria-hidden="true"
                                    size={18}
                                    className={now.passed ? "text-pass" : "text-fail"}
                                />
                                <span aria-hidden="true">{winner}</span>
                                <ArrowRight
                                    size={15}
                                    aria-hidden="true"
                                    className="dinner-owner-icon"
                                />
                                <span aria-hidden="true">{now.result.winner}</span>
                            </p>
                            {favorite && evidence ? (
                                <p>{change.preferred(evidence.count, evidence.total, favorite)}</p>
                            ) : null}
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
                                <EvidenceSummary
                                    icon={RankedBallot}
                                    label={change.votesLabel}
                                    name={change.showVotes}
                                />
                                <BallotCards
                                    compact
                                    label={ballotLabel(check.election)}
                                    favoriteLabel={playback.favorite}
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
