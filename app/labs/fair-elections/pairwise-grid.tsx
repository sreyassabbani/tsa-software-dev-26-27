import { type Election, pairwiseMatrix } from "@/labs/fair-elections"

function shortName(name: string): string {
    return name.includes(" ") ? (name.split(" ").at(-1) ?? name) : name
}

/** Shows every 1-on-1 head-to-head matchup so judges see Condorcet dominance immediately. */
export function PairwiseGrid({ election, title }: { election: Election; title?: string }) {
    const matrix = pairwiseMatrix(election)
    const pairs: {
        readonly key: string
        readonly winner: string
        readonly loser: string
        readonly winVotes: number
        readonly loseVotes: number
        readonly tie: boolean
    }[] = []

    for (let i = 0; i < election.candidates.length; i++) {
        const a = election.candidates[i] as string
        for (let j = i + 1; j < election.candidates.length; j++) {
            const b = election.candidates[j] as string
            const ab = matrix.get(a)?.get(b) ?? 0
            const ba = matrix.get(b)?.get(a) ?? 0
            if (ab >= ba) {
                pairs.push({
                    key: `${a}-${b}`,
                    winner: a,
                    loser: b,
                    winVotes: ab,
                    loseVotes: ba,
                    tie: ab === ba
                })
            } else {
                pairs.push({
                    key: `${a}-${b}`,
                    winner: b,
                    loser: a,
                    winVotes: ba,
                    loseVotes: ab,
                    tie: false
                })
            }
        }
    }

    return (
        <div className="rounded-tile border border-rule p-3">
            {title ? (
                <p className="mb-2 font-mono text-ink-soft text-xs uppercase tracking-wider">
                    {title}
                </p>
            ) : null}
            <ul className="flex flex-col gap-1.5 font-mono text-xs">
                {pairs.map((p) => (
                    <li key={p.key} className="flex items-center justify-between gap-2">
                        <span>
                            <strong>{shortName(p.winner)}</strong>{" "}
                            <span className="text-ink-soft">{p.tie ? "ties" : "beats"}</span>{" "}
                            {shortName(p.loser)}
                        </span>
                        <span className="tabular-nums text-ink-soft">
                            {p.winVotes.toLocaleString()}–{p.loseVotes.toLocaleString()}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
