import { BallotCards, type BallotMark } from "@/components/stage/ballot-cards"
import type { BallotFlip } from "@/labs/fair-elections/ballot-flip"
import {
    CY_YOUNG_2016,
    CY_YOUNG_2016_OFFICIAL,
    cyYoung2016Writers
} from "@/labs/fair-elections/cy-young-2016"
import { cyYoung2016Source } from "@/labs/fair-elections/history"
import { baseball, playback } from "./script"

const { winner: official, points } = CY_YOUNG_2016_OFFICIAL
const ballots = CY_YOUNG_2016.groups.map(({ ranking }, index) => ({
    label: cyYoung2016Writers[index] ?? baseball.ballot(index + 1),
    choices: ranking
}))

export function ExampleBallots({ firstPlaceLeader }: { firstPlaceLeader: string }) {
    const scored = (name: string, ranking: readonly string[]) => points[ranking.indexOf(name)] ?? 0
    const forFirstPlace = ballots.find(
        ({ choices }) => choices[0] === firstPlaceLeader && choices[1] === official
    )
    const forPoints = ballots.find(
        ({ choices }) =>
            choices[0] !== official &&
            choices[0] !== firstPlaceLeader &&
            scored(official, choices) > scored(firstPlaceLeader, choices)
    )
    const examples = [forFirstPlace, forPoints].filter((ballot) => ballot !== undefined)
    const markPoints = ({ choices }: (typeof ballots)[number], name: string): BallotMark =>
        name === official || name === firstPlaceLeader
            ? { kind: "counted", value: `+${scored(name, choices)}` }
            : { kind: "plain" }
    return (
        <details className="border-rule border-b">
            <summary className="min-h-11 py-3 font-semibold">{baseball.openTwo}</summary>
            <div className="pb-3">
                <BallotCards label={baseball.ballotPoints} ballots={examples} mark={markPoints} />
            </div>
        </details>
    )
}

export function BaseballBallots() {
    return (
        <div className="divide-y divide-rule border-rule border-y">
            <details>
                <summary className="min-h-11 py-3 font-semibold">
                    {baseball.openAll(ballots.length)}
                </summary>
                <div className="pb-3">
                    <BallotCards label={baseball.ranking} ballots={ballots} />
                </div>
            </details>
            <a
                className="inline-flex min-h-11 w-full items-center py-2 text-sm text-accent underline underline-offset-4"
                href={cyYoung2016Source.source}
            >
                {baseball.published}
            </a>
        </div>
    )
}

const position = (name: string, choices: readonly string[]) => {
    const index = choices.indexOf(name)
    return index < 0 ? baseball.unlisted : playback.place(index)
}

export function FlipBallots({ flip, original }: { flip: BallotFlip; original: string }) {
    return (
        <details className="border-rule border-b">
            <summary className="min-h-11 py-2 font-semibold">{baseball.openChanged}</summary>
            <ul aria-label={baseball.imagined} className="grid gap-2 pb-3">
                {flip.swaps.map(({ index, ranking }) => {
                    const ballot = ballots[index]
                    if (!ballot) return null
                    return (
                        <li key={ballot.label} className="rounded-tile bg-surface p-3">
                            <p className="font-semibold">{ballot.label}</p>
                            {[original, flip.against].map((name) => (
                                <p
                                    key={name}
                                    className="flex flex-wrap justify-between gap-x-2 text-sm"
                                >
                                    <span>{name}</span>
                                    <span className="font-mono">
                                        {position(name, ballot.choices)} → {position(name, ranking)}
                                    </span>
                                </p>
                            ))}
                        </li>
                    )
                })}
            </ul>
        </details>
    )
}
