import { Link } from "@tanstack/react-router"
import { ArrowRight, LayoutGrid, Trophy, Utensils } from "lucide-react"
import { useMemo } from "react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { smallestBallotFlip } from "@/labs/fair-elections/ballot-flip"
import {
    CY_YOUNG_2016,
    CY_YOUNG_2016_OFFICIAL,
    cyYoung2016Writers
} from "@/labs/fair-elections/cy-young-2016"
import { evaluateRule } from "@/labs/fair-elections/evaluate"
import { cyYoung2016Source } from "@/labs/fair-elections/history"
import type { VotingRule } from "@/labs/fair-elections/rule"
import { BaseballBallots, ExampleBallots, FlipBallots } from "./baseball-ballots"
import {
    BaseballCounts,
    BaseballTally,
    firstPlaceLeader,
    firstVotes,
    officialPoints
} from "./baseball-tally"
import { CardHeading } from "./compose-rule"
import { baseball, counting } from "./script"
import type { Pitcher } from "./trail"

const election = CY_YOUNG_2016
const { winner: official } = CY_YOUNG_2016_OFFICIAL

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
        <RealWorldCard
            title={baseball.opening}
            source={{
                href: cyYoung2016Source.source,
                label: baseball.publishedLabel,
                accessibleLabel: baseball.published
            }}
        >
            {(sourceLink) => (
                <>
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
                            <BaseballCounts
                                first={first}
                                before={before}
                                rule={rule}
                                after={after}
                                revised={revised}
                            />
                            <BaseballBallots sourceLink={sourceLink} />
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
            )}
        </RealWorldCard>
    )
}

export function BaseballAnswer({ active, answer }: { active: boolean; answer: Pitcher }) {
    return (
        <>
            <CardHeading>{baseball.answerOpening(answer)}</CardHeading>
            <div className="dinner-transfer">
                <div>
                    <Utensils size={20} aria-hidden="true" />
                    {baseball.fromDinner}
                </div>
                <ArrowRight size={18} aria-hidden="true" />
                <div>
                    <Trophy size={20} aria-hidden="true" />
                    {baseball.toBaseball}
                </div>
            </div>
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
