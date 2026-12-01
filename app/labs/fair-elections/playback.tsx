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
import { countWalkthrough } from "./count-walkthrough"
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
                                {candidate}{" "}
                                <span
                                    key={score}
                                    className="inline-block font-mono font-semibold motion-safe:animate-scene-in"
                                >
                                    {score}
                                </span>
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
    const cards = useMemo(() => electionCards(election), [election])
    const frames = useMemo(() => countWalkthrough(run.frames, cards), [run.frames, cards])
    const playback = usePlayback(frames.length, onReady, finished, 1050)
    const frame = frames[playback.current]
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
                ballots={cards}
                activeBallot={
                    frame.countedThrough !== undefined && frame.countedThrough >= 0
                        ? frame.countedThrough
                        : undefined
                }
                mark={(ballot, choice) => {
                    const mark = markBallot(frame, ballot, choice)
                    if (
                        frame.countedThrough !== undefined &&
                        cards.indexOf(ballot) > frame.countedThrough &&
                        mark.kind === "counted"
                    )
                        return { kind: "plain", rank: mark.rank }
                    return mark
                }}
            />
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-rule border-t pt-3">
                <CountTally frame={frame} />
                {finished ? null : <PlaybackControls playback={playback} copy={copy} />}
            </div>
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
            {children}
        </div>
    )
}
