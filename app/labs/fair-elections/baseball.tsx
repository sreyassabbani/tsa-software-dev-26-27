import { Link } from "@tanstack/react-router"
import { ArrowRight, LayoutGrid, ListOrdered } from "lucide-react"
import { useMemo } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { smallestBallotFlip } from "@/labs/fair-elections/ballot-flip"
import {
    CY_YOUNG_2016,
    CY_YOUNG_2016_OFFICIAL,
    cyYoung2016Writers
} from "@/labs/fair-elections/cy-young-2016"
import { type Evaluation, evaluateRule } from "@/labs/fair-elections/evaluate"
import type { VotingRule } from "@/labs/fair-elections/rule"
import { BaseballBallots, ExampleBallots, FlipBallots } from "./baseball-ballots"
import { BaseballTally, firstPlaceLeader, firstVotes, officialPoints } from "./baseball-tally"
import { CardHeading } from "./compose-rule"
import { EvidenceSummary } from "./evidence-summary"
import { CountTally } from "./playback"
import { baseball, counting } from "./script"
import type { Pitcher } from "./trail"
import { VotingSteps } from "./voting-steps"

const election = CY_YOUNG_2016
const { winner: official } = CY_YOUNG_2016_OFFICIAL

function RuleCount({ label, rule, run }: { label: string; rule: VotingRule; run: Evaluation }) {
    return (
        <section className="grid gap-2">
            <h3 className="font-semibold">{label}</h3>
            <VotingSteps rule={rule} election={election} />
            <ol className="grid gap-3">
                {run.rounds.map((round, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: the rounds stay in the order they were run
                    <li key={index} className="border-rule border-t pt-2">
                        <CountTally
                            frame={{ round, removed: round.removed, step: 0, dropped: [] }}
                        />
                    </li>
                ))}
            </ol>
        </section>
    )
}

export function Baseball({
    first,
    rule,
    revised,
    hasGroup,
    onAnswer
}: {
    first: VotingRule
    rule: VotingRule
    revised: boolean
    hasGroup: boolean
    onAnswer?: (answer: Pitcher) => void
}) {
    const before = useMemo(() => evaluateRule(election, first), [first])
    const after = useMemo(() => evaluateRule(election, rule), [rule])
    const agree = revised && before.winner === after.winner
    // This is a small hypothetical to read on a phone. Search at most two writers.
    const flip = useMemo(
        () => (agree ? smallestBallotFlip(election, rule, 2) : undefined),
        [agree, rule]
    )
    const swap = flip?.swaps.length === 1 ? flip.swaps[0] : undefined
    const writer = swap ? cyYoung2016Writers[swap.index] : undefined
    const contenders = [...new Set([official, firstPlaceLeader, before.winner, after.winner])]
    const changed = hasGroup ? baseball.changed : baseball.changedBefore
    const originalMethod = counting(first.count)
    const finalMethod = counting(rule.count)
    const revision =
        originalMethod === counting({ kind: "points", points: [1] }) &&
        finalMethod === counting({ kind: "points", points: [2, 1] })
            ? baseball.pointsForSecondToo
            : finalMethod
    return (
        <>
            <CardHeading>{baseball.opening}</CardHeading>
            <p className="max-w-prose">{baseball.setup}</p>
            <ul className="grid list-disc gap-2 pl-5">
                <li>
                    {baseball.first(originalMethod, before.winner)}{" "}
                    {baseball.firstVotes(firstVotes.get(before.winner) ?? 0)}
                </li>
                {revised ? <li>{changed(revision, after.winner)}</li> : null}
                <li>
                    {baseball.official(
                        official,
                        officialPoints.get(official) ?? 0,
                        officialPoints.get(firstPlaceLeader) ?? 0
                    )}
                </li>
            </ul>
            {agree ? (
                <p>
                    {baseball.agrees(after.winner)}{" "}
                    {flip
                        ? writer
                            ? baseball.swap(writer, flip.winner)
                            : baseball.swapMany(flip.swaps.length, flip.winner)
                        : null}
                </p>
            ) : null}
            <div className="grid min-w-0 gap-4 md:grid-cols-2 md:items-start">
                <div className="grid min-w-0 gap-2">
                    <BaseballTally contenders={contenders} />
                    <ExampleBallots firstPlaceLeader={firstPlaceLeader} />
                    {flip ? <FlipBallots flip={flip} original={after.winner} /> : null}
                </div>
                <div className="grid min-w-0 gap-2">
                    <details className="border-rule border-b">
                        <EvidenceSummary
                            icon={ListOrdered}
                            label={baseball.countsLabel}
                            name={baseball.countsLabel}
                        />
                        <div className="grid gap-4 pb-3">
                            <RuleCount label={baseball.firstCount} rule={first} run={before} />
                            {revised ? (
                                <RuleCount label={baseball.finalCount} rule={rule} run={after} />
                            ) : null}
                        </div>
                    </details>
                    <BaseballBallots />
                </div>
            </div>
            <section className="grid gap-3 border-rule border-t pt-3">
                <h3 className="editorial-sub">{baseball.ask}</h3>
                {onAnswer ? (
                    <div className="flex flex-wrap gap-2">
                        <Button tone="quiet" onClick={() => onAnswer("Justin Verlander")}>
                            {baseball.verlander}
                        </Button>
                        <Button tone="quiet" onClick={() => onAnswer("Rick Porcello")}>
                            {baseball.porcello}
                        </Button>
                    </div>
                ) : null}
            </section>
        </>
    )
}

export function BaseballAnswer({ active }: { active: boolean }) {
    return (
        <>
            <CardHeading>{baseball.answerOpening}</CardHeading>
            <p className="max-w-prose">{baseball.explanation}</p>
            {active ? (
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/tracks/$trackId"
                        params={{ trackId: "group-decisions" }}
                        className={buttonVariants()}
                    >
                        {baseball.whatComesAfter}
                        <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link to="/" className={buttonVariants({ tone: "quiet" })}>
                        <LayoutGrid size={18} aria-hidden="true" />
                        {baseball.restart}
                    </Link>
                </div>
            ) : null}
        </>
    )
}
