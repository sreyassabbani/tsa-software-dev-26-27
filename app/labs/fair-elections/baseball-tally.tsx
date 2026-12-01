import { ListOrdered } from "lucide-react"
import { firstChoices, pointTotals } from "@/labs/fair-elections/ballots"
import {
    CY_YOUNG_2016_OFFICIAL,
    CY_YOUNG_2016 as election
} from "@/labs/fair-elections/cy-young-2016"
import type { Evaluation } from "@/labs/fair-elections/evaluate"
import type { VotingRule } from "@/labs/fair-elections/rule"
import { EvidenceSummary } from "./evidence-summary"
import { CountTally } from "./playback"
import { baseball } from "./script"
import { VotingSteps } from "./voting-steps"

const { winner: official, points } = CY_YOUNG_2016_OFFICIAL
export const firstVotes = firstChoices(election)
const secondVotes = pointTotals(election, [0, 1])
export const officialPoints = pointTotals(election, points)
export const firstPlaceLeader = [...firstVotes].reduce((a, b) => (a[1] >= b[1] ? a : b))[0]

export function BaseballTally({ contenders }: { contenders: readonly string[] }) {
    return (
        <table className="w-full border-collapse text-sm">
            <caption className="pb-2 text-left font-semibold">{baseball.tally}</caption>
            <thead className="border-rule border-b text-ink-soft">
                <tr>
                    <th scope="col" className="pb-2 pr-1 text-left">
                        {baseball.pitcher}
                    </th>
                    <th scope="col" className="px-1 pb-2 text-right">
                        {baseball.firstPlace}
                    </th>
                    <th scope="col" className="px-1 pb-2 text-right">
                        {baseball.secondPlace}
                    </th>
                    <th scope="col" className="max-w-18 pl-1 pb-2 text-right">
                        {baseball.officialPoints}
                    </th>
                </tr>
            </thead>
            <tbody>
                {contenders.map((name) => (
                    <tr key={name} className="border-rule border-b">
                        <th scope="row" className="py-2 pr-1 text-left font-semibold">
                            {name}
                        </th>
                        <td
                            className={`px-1 text-right font-mono ${name === firstPlaceLeader ? "font-bold" : ""}`}
                        >
                            {firstVotes.get(name)}
                        </td>
                        <td className="px-1 text-right font-mono">{secondVotes.get(name)}</td>
                        <td
                            className={`pl-1 text-right font-mono ${name === official ? "font-bold" : ""}`}
                        >
                            {officialPoints.get(name)}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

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

export function BaseballCounts({
    first,
    before,
    rule,
    after,
    revised
}: {
    first: VotingRule
    before: Evaluation
    rule: VotingRule
    after: Evaluation
    revised: boolean
}) {
    return (
        <details className="border-rule border-b">
            <EvidenceSummary
                icon={ListOrdered}
                label={baseball.countsLabel}
                name={baseball.countsLabel}
            />
            <div className="grid gap-4 pb-3">
                <RuleCount label={baseball.firstCount} rule={first} run={before} />
                {revised ? <RuleCount label={baseball.finalCount} rule={rule} run={after} /> : null}
            </div>
        </details>
    )
}
