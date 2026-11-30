import { type ReactNode, useMemo } from "react"
import { BallotCards } from "@/components/stage/ballot-cards"
import { PlaybackControls, RuleSteps, usePlayback } from "@/components/stage/rule-playback"
import type { Election, VotingRule } from "@/labs/fair-elections"
import {
    countPlayback,
    electionCards,
    type Frame,
    markBallot,
    measureNames,
    playbackResult
} from "./count-frames"

export function CountTally({ frame }: { frame: Frame }) {
    const { round, removed, matches } = frame
    return (
        <div className="grid gap-2">
            {removed ? <p className="font-semibold">{removed} drops out.</p> : null}
            {matches?.length ? (
                <ul aria-label="Ballots that prefer each place" className="text-sm">
                    {matches.map(({ a, b, aheadA, aheadB }) => (
                        <li key={JSON.stringify([a, b])}>
                            {a}{" "}
                            <span className="font-mono">
                                {aheadA}–{aheadB}
                            </span>{" "}
                            {b}
                        </li>
                    ))}
                </ul>
            ) : null}
            {round ? (
                <div className="flex flex-wrap items-baseline gap-2">
                    <p className="text-sm text-ink-soft">{measureNames[round.measure]}</p>
                    <ul className="flex flex-wrap gap-1.5" aria-label={measureNames[round.measure]}>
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
    children
}: {
    election: Election
    label: string
    rule: VotingRule
    onReady?: (ready: boolean) => void
    showSteps?: boolean
    children?: ReactNode
}) {
    const { frames, steps, winner } = useMemo(() => countPlayback(election, rule), [election, rule])
    return (
        <PlaybackRun
            frames={frames}
            steps={steps}
            winner={winner}
            election={election}
            label={label}
            onReady={onReady}
            showSteps={showSteps}
        >
            {children}
        </PlaybackRun>
    )
}

function PlaybackRun({
    frames,
    steps,
    winner,
    election,
    label,
    onReady,
    showSteps,
    children
}: ReturnType<typeof countPlayback> & {
    election: Election
    label: string
    onReady?: (ready: boolean) => void
    showSteps: boolean
    children?: ReactNode
}) {
    const playback = usePlayback(frames.length, onReady)
    const frame = frames[playback.current]
    if (!frame) return null
    return (
        <div className="grid min-w-0 gap-3">
            {showSteps ? (
                <p
                    className="rounded-tile border border-rule bg-surface p-2 text-sm"
                    aria-live="polite"
                >
                    <span className="mr-2 font-mono text-xs text-ink-soft">
                        {frame.step + 1} / {steps.length}
                    </span>
                    {steps[frame.step]}
                </p>
            ) : null}
            <BallotCards
                compact
                label={label}
                ballots={electionCards(election)}
                mark={(ballot, choice) => markBallot(frame, ballot, choice)}
            />
            <CountTally frame={frame} />
            <p className="text-lg font-semibold empty:hidden" aria-live="polite">
                {playback.current === playback.end ? playbackResult(frame, winner) : null}
            </p>
            <PlaybackControls playback={playback} />
            {children}
            {showSteps ? (
                <details className="max-w-full">
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
                        See all steps
                    </summary>
                    <RuleSteps steps={steps} active={frame.step} />
                </details>
            ) : null}
        </div>
    )
}
