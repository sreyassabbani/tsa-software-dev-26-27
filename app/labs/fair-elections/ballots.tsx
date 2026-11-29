import type { Election } from "@/labs/fair-elections"

export function shortName(name: string): string {
    return name.split(" ").at(-1) ?? name
}

const ballotOrder = (ranking: readonly string[]) => ranking.map(shortName).join(" > ")

const ballotCount = (count: number) =>
    `${count.toLocaleString("en-US")} ${count === 1 ? "ballot" : "ballots"}`

/** Every kind of ballot in an election and how many voters cast it. */
export function BallotList({ election, title }: { election: Election; title: string }) {
    return (
        <div className="paper-slip">
            <p className="mb-2 font-semibold text-(length:--text-mono-data)">{title}</p>
            <ul className="font-mono text-(length:--text-label)">
                {election.groups.map((group, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: two groups may rank alike
                    <li key={index} className="ledger-row">
                        <span>{ballotOrder(group.ranking)}</span>
                        <span className="text-ink-soft tabular-nums">
                            {ballotCount(group.count)}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
