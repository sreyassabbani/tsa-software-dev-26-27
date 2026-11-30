import { type ReactNode, useMemo } from "react"
import { BallotCards } from "@/components/stage/ballot-cards"
import { PlaybackControls, usePlayback } from "@/components/stage/rule-playback"
import type { Election, VotingRule } from "@/labs/fair-elections"
import {
    countPlayback,
    electionCards,
    type Frame,
    markBallot,
    playbackReason
} from "./count-frames"
import { playback as copy, readBack } from "./script"
import { CurrentStep, VotingSteps } from "./voting-steps"

export function CountTally({ frame }: { frame: Frame }) {
    const { round, removed, matches } = frame
    return (
        <div className="grid gap-2 empty:hidden">
            {removed ? <p className="font-semibold">{copy.removed(removed)}</p> : null}
            {matches?.length ? (
                <ul aria-label={copy.matchLabel} className="text-sm">
                    {matches.map(({ a, b, aheadA, aheadB }) => (
                        <li key={JSON.stringify([a, b])}>
                            {copy.prefer(aheadA, a)} {copy.prefer(aheadB, b)}
                        </li>
                    ))}
                </ul>
            ) : null}
            {round ? (
                <div className="flex flex-wrap items-baseline gap-2">
                    <p className="text-sm text-ink-soft">{copy.measures[round.measure]}</p>
                    <ul
                        className="flex flex-wrap gap-1.5"
                        aria-label={copy.measures[round.measure]}
                    >
                        {round.scores.map(({ candidate, score }) => (
                            <li
                                key={candidate}
                                className="rounded-tile bg-paper-deep px-2 py-1 text-sm"
                            >
                                {candidate} <span className="font-mono font-semibold">{score}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    )
}

export function VotingPlayback({
    election,
    label,
    rule,
    onReady,
    showSteps = true,
    finished = false,
    children
}: {
    election: Election
    label: string
    rule: VotingRule
    onReady?: (ready: boolean) => void
    showSteps?: boolean
    finished?: boolean
    children?: ReactNode
}) {
    const run = useMemo(() => countPlayback(election, rule), [election, rule])
    const playback = usePlayback(run.frames.length, onReady, finished)
    const frame = run.frames[playback.current]
    if (!frame) return null
    const done = playback.current === playback.end
    return (
        <div className="grid min-w-0 gap-3">
            {showSteps && !done ? (
                <CurrentStep rule={rule} election={election} active={frame.step} />
            ) : null}
            <BallotCards
                compact
                favoriteLabel={copy.favorite}
                label={label}
                ballots={electionCards(election)}
                mark={(ballot, choice) => markBallot(frame, ballot, choice)}
            />
            <CountTally frame={frame} />
            {showSteps && done ? (
                finished ? (
                    // A card opened from the trail is for reviewing, so its steps stay listed.
                    <VotingSteps rule={rule} election={election} />
                ) : (
                    <details>
                        <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                            {copy.allSteps(run.steps.length)}
                        </summary>
                        <VotingSteps rule={rule} election={election} />
                    </details>
                )
            ) : null}
            {showSteps && done ? (
                <div aria-live="polite">
                    <p className="text-lg font-semibold">{readBack.result(run.winner)}</p>
                    <p>{playbackReason(election, run, rule)}</p>
                </div>
            ) : null}
            {finished ? null : <PlaybackControls playback={playback} copy={copy} />}
            {children}
        </div>
    )
}
