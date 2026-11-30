import { firstChoices, pointTotals } from "@/labs/fair-elections/ballots"
import {
    CY_YOUNG_2016_OFFICIAL,
    CY_YOUNG_2016 as election
} from "@/labs/fair-elections/cy-young-2016"

const { winner: official, points } = CY_YOUNG_2016_OFFICIAL
export const firstVotes = firstChoices(election)
const secondVotes = pointTotals(election, [0, 1])
const officialPoints = pointTotals(election, points)
export const firstPlaceLeader = [...firstVotes].reduce((a, b) => (a[1] >= b[1] ? a : b))[0]

export function BaseballTally({ contenders }: { contenders: readonly string[] }) {
    return (
        <table className="w-full border-collapse text-sm">
            <caption className="pb-2 text-left font-semibold">What the ballots say</caption>
            <thead className="border-rule border-b text-ink-soft">
                <tr>
                    <th scope="col" className="pb-2 pr-1 text-left">
                        Pitcher
                    </th>
                    <th scope="col" className="px-1 pb-2 text-right">
                        1st place
                    </th>
                    <th scope="col" className="px-1 pb-2 text-right">
                        2nd place
                    </th>
                    <th scope="col" className="max-w-18 pl-1 pb-2 text-right">
                        Official points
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
