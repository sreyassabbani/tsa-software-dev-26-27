import { ArrowDown } from "lucide-react"
import { useMemo } from "react"
import { type BallotCard, BallotCards } from "@/components/stage/ballot-cards"
import { PlaybackControls, TwoReadings, usePlayback } from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
import type { Election, VotingRule } from "@/labs/fair-elections"
import { cn } from "@/lib/utils"
import { countPlayback, markBallot } from "./count-frames"
import { CountTally } from "./playback"
import { comparesLastChoices, comparisonCards, readingNames } from "./reading-comparison"
import { playback as copy, reading } from "./script"

export function CompareReadings({
    election,
    label,
    rules,
    onChoose
}: {
    election: Election
    label: string
    rules: readonly [VotingRule, VotingRule]
    onChoose?: (rule: VotingRule) => void
}) {
    const [a, b] = useMemo(
        () => [countPlayback(election, rules[0]), countPlayback(election, rules[1])] as const,
        [rules, election]
    )
    const cards = useMemo(() => comparisonCards(election), [election])
    const names = readingNames(rules)
    const split = a.steps.findIndex((line, index) => line !== b.steps[index])
    const lastChoices = comparesLastChoices(rules)
    const playback = usePlayback(Math.max(a.frames.length, b.frames.length), undefined, !onChoose)
    const choose = (index: 0 | 1) => (
        <Button
            key={index}
            tone="quiet"
            className="h-auto min-h-11 whitespace-normal py-2 text-center leading-snug"
            onClick={() => onChoose?.(rules[index])}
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
            {onChoose ? <PlaybackControls playback={playback} copy={copy} /> : null}
            <p className="text-sm text-ink-soft">
                {label}
                {lastChoices ? (
                    <span className="ml-2 inline-flex items-center gap-1">
                        <ArrowDown aria-hidden="true" size={13} className="dinner-owner-icon" />
                        {copy.lastChoice}
                    </span>
                ) : null}
            </p>
            <TwoReadings
                left={
                    <>
                        <h3 className="mb-2 font-semibold">{names[0]}</h3>
                        {side(a)}
                    </>
                }
                right={
                    <>
                        <h3 className="mb-2 font-semibold">{names[1]}</h3>
                        {side(b)}
                    </>
                }
            />
            {ended ? (
                <p className="font-semibold" aria-live="polite">
                    {a.winner === b.winner
                        ? reading.same(a.winner)
                        : reading.different(a.winner, b.winner)}
                </p>
            ) : null}
            <div>
                <h3 className="editorial-sub">{reading.choose}</h3>
                {onChoose ? (
                    <div className="mt-2 grid grid-cols-2 gap-3">
                        {choose(0)}
                        {choose(1)}
                    </div>
                ) : null}
            </div>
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
        ? copy.picked(run.winner)
        : frame.removed
          ? copy.crossed(frame.removed)
          : lastChoices && frame.round?.measure === "last-places"
            ? frame.dropped.length
                ? copy.countAgain
                : copy.countLast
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
                favoriteLabel={copy.favorite}
                ballots={ballots}
                mark={(ballot, choice) => markBallot(frame, ballot, choice)}
            />
        </>
    )
}
