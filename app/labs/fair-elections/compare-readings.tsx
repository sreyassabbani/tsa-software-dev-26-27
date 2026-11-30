import { useMemo } from "react"
import { type BallotCard, BallotCards } from "@/components/stage/ballot-cards"
import { PlaybackControls, TwoReadings, usePlayback } from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
import type { Election, VotingRule } from "@/labs/fair-elections"
import { cn } from "@/lib/utils"
import { countPlayback, markBallot } from "./count-frames"
import { CountTally } from "./playback"
import { comparesLastChoices, comparisonCards, readingNames } from "./reading-comparison"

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
    const [a, b] = useMemo(
        () => [countPlayback(election, rules[0]), countPlayback(election, rules[1])] as const,
        [rules, election]
    )
    const cards = useMemo(() => comparisonCards(election), [election])
    const names = readingNames(rules)
    const split = a.steps.findIndex((line, index) => line !== b.steps[index])
    const lastChoices = comparesLastChoices(rules)
    const playback = usePlayback(Math.max(a.frames.length, b.frames.length))
    const choose = (index: 0 | 1) => (
        <Button
            key={index}
            tone="quiet"
            className="h-auto min-h-11 whitespace-normal py-2 text-center leading-snug"
            onClick={() => onChoose(rules[index])}
        >
            {names[index]}
        </Button>
    )
    const side = (run: typeof a) => (
        <Reading
            run={run}
            current={playback.current}
            ballots={cards}
            split={split}
            lastChoices={lastChoices}
        />
    )
    const ended = playback.current === playback.end

    return (
        <div className="grid gap-3">
            <div className="grid gap-1" aria-live="polite">
                {ended ? (
                    <p className="font-semibold">
                        {a.winner === b.winner
                            ? `Both pick ${a.winner} on these votes.`
                            : `On these votes, the first picks ${a.winner} and the second picks ${b.winner}.`}
                    </p>
                ) : null}
                {lastChoices ? (
                    <p className="text-sm text-ink-soft">
                        One stops after the first count. The other counts again after crossing out a
                        place. That can change who wins when a friend’s next choice becomes their
                        last.
                    </p>
                ) : null}
            </div>
            <PlaybackControls playback={playback} />
            <p className="text-sm text-ink-soft">
                {label}
                {lastChoices ? " ↓ marks a last choice." : ""}
            </p>
            <TwoReadings left={side(a)} right={side(b)} choices={[choose(0), choose(1)]} />
        </div>
    )
}

function Reading({
    run,
    current,
    ballots,
    split,
    lastChoices
}: {
    run: ReturnType<typeof countPlayback>
    current: number
    ballots: readonly BallotCard[]
    split: number
    lastChoices: boolean
}) {
    const index = Math.min(current, run.frames.length - 1)
    const frame = run.frames[index]
    if (!frame) return null
    const ended = index === run.frames.length - 1
    const action = ended
        ? `Picks ${run.winner}.`
        : frame.removed
          ? `Cross out ${frame.removed}. Move the other choices up.`
          : lastChoices && frame.round?.measure === "last-places"
            ? frame.dropped.length
                ? "Count last choices again."
                : "Count how often each place comes last."
            : run.steps[frame.step]
    const differs = lastChoices ? frame.removed !== undefined : frame.step === split
    return (
        <>
            <p
                className={cn(
                    "rounded-tile p-2 text-sm leading-snug",
                    differs ? "bg-accent-soft text-accent" : "bg-surface"
                )}
            >
                {action}
            </p>
            <div>{frame.removed ? null : <CountTally frame={frame} />}</div>
            <BallotCards
                compact
                ballots={ballots}
                mark={(ballot, choice) => markBallot(frame, ballot, choice)}
            />
        </>
    )
}
