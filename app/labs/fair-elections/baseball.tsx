import { useMemo, useState } from "react"
import { RuleSteps } from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
import { smallestBallotFlip } from "@/labs/fair-elections/ballot-flip"
import { CY_YOUNG_2016, CY_YOUNG_2016_OFFICIAL } from "@/labs/fair-elections/cy-young-2016"
import { describeVotingRule } from "@/labs/fair-elections/describe"
import { type Evaluation, evaluateRule } from "@/labs/fair-elections/evaluate"
import type { VotingRule } from "@/labs/fair-elections/rule"
import { BaseballBallots, ExampleBallots, FlipBallots } from "./baseball-ballots"
import { BaseballTally, firstPlaceLeader, firstVotes } from "./baseball-tally"
import { measureNames } from "./count-frames"
import { CountTally } from "./playback"

const election = CY_YOUNG_2016
const { winner: official, points } = CY_YOUNG_2016_OFFICIAL
function compare(first: VotingRule, rule: VotingRule) {
    const before = evaluateRule(election, first)
    const after = evaluateRule(election, rule)
    const picks = [...new Set([before.winner, after.winner, official])]
    if (picks.length === 1) picks.push(firstPlaceLeader)
    const contenders = [...new Set([official, firstPlaceLeader, ...picks])]
    if (before.winner !== after.winner) return { before, after, picks, contenders }
    const newerFlip = smallestBallotFlip(election, rule)
    const olderFlip = first === rule ? newerFlip : smallestBallotFlip(election, first)
    const change =
        olderFlip && (!newerFlip || olderFlip.swaps.length < newerFlip.swaps.length)
            ? { flip: olderFlip, label: "your first rule" }
            : newerFlip && { flip: newerFlip, label: "your final rule" }
    return { before, after, picks, contenders, change }
}

function Winner({
    label,
    winner,
    run,
    rule
}: {
    label: string
    winner: string
    run?: Evaluation
    rule?: VotingRule
}) {
    const round = run?.rounds.length === 1 ? run.rounds[0] : undefined
    const score = round?.scores.find(({ candidate }) => candidate === winner)?.score
    const count = rule?.count
    const firstOnly =
        count?.kind === "points" &&
        count.points[0] === 1 &&
        count.points.slice(1).every((weight) => weight === 0)
    return (
        <div className="grid grid-cols-[6.3rem_1fr] items-baseline gap-x-2 py-2 sm:block sm:px-4 sm:py-3">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="font-semibold sm:mt-1 sm:text-xl">{winner}</dd>
            {round && score !== undefined ? (
                <dd className="col-start-2 text-sm text-ink-soft">
                    <span className="font-mono">{firstOnly ? firstVotes.get(winner) : score}</span>{" "}
                    {firstOnly ? "first-place votes" : measureNames[round.measure].toLowerCase()}
                </dd>
            ) : null}
        </div>
    )
}

function RuleCount({ label, rule, run }: { label: string; rule: VotingRule; run: Evaluation }) {
    return (
        <section className="grid gap-2">
            <h3 className="font-semibold">{label}</h3>
            <RuleSteps steps={describeVotingRule(rule, election)} />
            <ol className="grid gap-3">
                {run.rounds.map((round, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: rounds have a fixed order within a completed count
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
    onAnswer
}: {
    first: VotingRule
    rule: VotingRule
    onAnswer: () => void
}) {
    const { before, after, picks, contenders, change } = useMemo(
        () => compare(first, rule),
        [first, rule]
    )
    const [answer, setAnswer] = useState<string>()
    return (
        <article className="grid gap-5">
            <header className="grid gap-2">
                <p className="text-sm font-semibold text-ink-soft">
                    2016 American League Cy Young Award
                </p>
                <h1 className="editorial-title" tabIndex={-1}>
                    Same ballots. Who wins?
                </h1>
                <p>
                    Baseball writers listed their picks for the American League’s best pitcher. Your
                    first and final rules count those same {election.groups.length} published votes.
                </p>
            </header>
            <dl className="divide-y divide-rule rounded-tile bg-surface px-3 sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-0">
                <Winner label="Your first rule" winner={before.winner} run={before} rule={first} />
                <Winner label="Your final rule" winner={after.winner} run={after} rule={rule} />
                <Winner label="Official winner" winner={official} />
            </dl>
            {before.winner === after.winner ? (
                <p>
                    Both of your rules pick <strong>{after.winner}</strong>.
                </p>
            ) : null}
            <div className="grid gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-start md:gap-x-8">
                <div className="grid gap-3">
                    <BaseballTally contenders={contenders} />
                    <ExampleBallots firstPlaceLeader={firstPlaceLeader} />
                    <details className="border-rule border-b">
                        <summary className="min-h-11 py-2 font-semibold">
                            See how your rules counted
                        </summary>
                        <div className="grid gap-5 pb-3">
                            <RuleCount label="Your first rule" rule={first} run={before} />
                            <RuleCount label="Your final rule" rule={rule} run={after} />
                        </div>
                    </details>
                </div>
                <section
                    className="grid gap-3 border-rule border-l-2 pl-4"
                    aria-labelledby="defend-result"
                >
                    <h2 id="defend-result" className="editorial-sub">
                        Which result would you defend to the pitchers?
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {picks.map((choice) => (
                            <Button
                                key={choice}
                                tone={answer === choice ? "primary" : "quiet"}
                                aria-pressed={answer === choice}
                                onClick={() => {
                                    if (!answer) onAnswer()
                                    setAnswer(choice)
                                }}
                            >
                                {choice}
                            </Button>
                        ))}
                    </div>
                    <div aria-live="polite" className="grid gap-3">
                        {answer ? (
                            <>
                                <p>
                                    The writers faced the same choice your friends did. Should the
                                    most first choices win, or should second and lower choices count
                                    too? The writers gave {points.join(", ")} points from first to
                                    fifth. {official} got more second places, enough to finish ahead
                                    of {firstPlaceLeader} on points.
                                </p>
                                {change ? (
                                    <FlipBallots {...change} original={after.winner} />
                                ) : before.winner === after.winner ? (
                                    <p>
                                        Swapping the same two names on any number of ballots leaves
                                        your winner in place.
                                    </p>
                                ) : null}
                            </>
                        ) : null}
                    </div>
                </section>
            </div>
            <BaseballBallots />
        </article>
    )
}
