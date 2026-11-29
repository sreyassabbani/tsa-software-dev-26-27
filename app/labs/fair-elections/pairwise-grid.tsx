import { type Election, pairwiseMatrix } from "@/labs/fair-elections"
import { shortName } from "./ballots"

/** Every one-on-one matchup, so anyone can check by eye who beats whom. */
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
        <div className="paper-slip">
            {title ? <p className="font-semibold text-(length:--text-mono-data)">{title}</p> : null}
            <p className="mt-1 mb-2 text-ink-soft text-(length:--text-label)">
                One-on-one means comparing two candidates: the numbers are how many ballots rank
                each one higher.
            </p>
            <ul className="font-mono text-(length:--text-label)">
                {pairs.map((p) => (
                    <li key={p.key} className="ledger-row">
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
