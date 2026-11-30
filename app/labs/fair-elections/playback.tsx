import { type ReactNode, useMemo } from "react"
import { BallotCards } from "@/components/stage/ballot-cards"
import {
    PlaybackControls,
    RuleSteps,
    TwoReadings,
    usePlayback
} from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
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

export function CompareReadings({
    election,
    label,
    rules,
    onChoose
}: {
    election: Election
    label: string
    rules: readonly [VotingRule, VotingRule]
    onChoose: (rule: VotingRule) => void
}) {
    const runs = useMemo(
        () => rules.map((rule) => countPlayback(election, rule)),
        [rules, election]
    )
    const [a, b] = runs
    if (!a || !b) throw new Error("two readings are needed")
    const split = a.steps.findIndex((line, index) => line !== b.steps[index])
    const playback = usePlayback(Math.max(a.frames.length, b.frames.length))
    const side = (run: typeof a, rule: VotingRule, number: number) => {
        const index = Math.min(playback.current, run.frames.length - 1)
        const frame = run.frames[index]
        if (!frame) return null
        return (
            <div className="grid gap-3">
                <h2 className="font-semibold">Reading {number}</h2>
                <RuleSteps steps={run.steps} active={frame.step} split={split} compare />
                <CountTally frame={frame} />
                {index === run.frames.length - 1 ? (
                    <p className="font-semibold">Picks {run.winner}.</p>
                ) : null}
                <Button tone="quiet" onClick={() => onChoose(rule)}>
                    Use reading {number}
                </Button>
            </div>
        )
    }
    return (
        <div className="grid gap-5">
            <BallotCards compact label={label} ballots={electionCards(election)} />
            <TwoReadings left={side(a, rules[0], 1)} right={side(b, rules[1], 2)} />
            <PlaybackControls playback={playback} />
        </div>
    )
}
