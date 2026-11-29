import { useMemo, useState } from "react"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    arrow,
    type BallotGroup,
    type Election,
    evaluateRule,
    knownRules
} from "@/labs/fair-elections"

const CHOICES = ["Pizza", "Tacos", "Ramen"] as const
const RANKINGS: readonly (readonly string[])[] = [
    ["Pizza", "Tacos", "Ramen"],
    ["Tacos", "Ramen", "Pizza"],
    ["Ramen", "Tacos", "Pizza"]
]

// Shown only after the reveal, so the historical ways of counting can be compared.
const RULES = [
    { label: "Most 1st choices", rule: knownRules.plurality },
    { label: "Points (2, 1, 0)", rule: knownRules.borda },
    { label: "Drop last place, recount", rule: knownRules.irv },
    { label: "Head-to-head", rule: knownRules.condorcet }
]

export function ElectionLife({
    onDone,
    onRetry
}: {
    onDone: (next: "/" | "/mix") => void
    onRetry: () => void
}) {
    const [counts, setCounts] = useState<[number, number, number]>([4, 3, 2])

    const election: Election = useMemo(() => {
        const groups: BallotGroup[] = RANKINGS.map((ranking, i) => ({
            ranking,
            count: counts[i] ?? 0
        }))
        return { candidates: CHOICES, groups }
    }, [counts])

    const adjust = (index: 0 | 1 | 2, delta: number) => {
        const next: [number, number, number] = [...counts]
        next[index] = Math.max(0, Math.min(20, next[index] + delta))
        setCounts(next)
    }

    return (
        <Screen
            top={<LabTopBar title="Fair Elections" detail="Your vote" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={() => onDone("/mix")}>
                        Try a new situation
                    </Button>
                    <Button tone="quiet" width="full" onClick={() => onDone("/")}>
                        Back to the labs
                    </Button>
                    <Button tone="bare" width="full" onClick={onRetry}>
                        Test another rule
                    </Button>
                </div>
            }
        >
            <Kicker>Your turn</Kicker>
            <h2 className="editorial-sub mt-2">Where should the group eat?</h2>
            <p className="mt-3 text-(length:--text-body) text-ink-soft leading-(--leading-body)">
                Each line is one way of ranking three restaurants. Change how many friends voted
                each way, and watch four ways of counting disagree about the same ballots.
            </p>

            <div className="index-list mt-4">
                {RANKINGS.map((ranking, i) => {
                    const idx = i as 0 | 1 | 2
                    return (
                        <div
                            key={ranking.join(">")}
                            className="flex items-center justify-between gap-2 border-rule border-b py-2"
                        >
                            <span className="font-mono text-(length:--text-mono-data)">
                                {ranking.join(" > ")}
                            </span>
                            <div className="flex items-center gap-2 font-mono">
                                <button
                                    type="button"
                                    aria-label={`One fewer voter ranking ${ranking.join(" > ")}`}
                                    onClick={() => adjust(idx, -1)}
                                    className="min-h-11 min-w-11 rounded-tile border border-rule"
                                >
                                    −
                                </button>
                                <span className="w-6 text-center tabular-nums">{counts[idx]}</span>
                                <button
                                    type="button"
                                    aria-label={`One more voter ranking ${ranking.join(" > ")}`}
                                    onClick={() => adjust(idx, 1)}
                                    className="min-h-11 min-w-11 rounded-tile border border-rule"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>

            <dl className="paper-slip mt-4">
                {RULES.map(({ label, rule }) => (
                    <div key={label} className="ledger-row">
                        <dt className="text-ink-soft text-(length:--text-label)">{label}</dt>
                        <dd className="font-mono font-semibold text-(length:--text-mono-data)">
                            {evaluateRule(election, rule).winner}
                        </dd>
                    </div>
                ))}
            </dl>

            <p className="mt-4 font-mono text-ink-soft text-(length:--text-label)">
                Source: {arrow.label}
            </p>
        </Screen>
    )
}
