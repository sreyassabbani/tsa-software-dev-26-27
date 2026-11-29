import { useMemo, useState } from "react"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    arrow,
    type BallotGroup,
    type Election,
    evaluateRule,
    type VotingRule
} from "@/labs/fair-elections"

const CHOICES = ["Pizza", "Tacos", "Ramen"] as const
const RANKINGS: readonly (readonly string[])[] = [
    ["Pizza", "Tacos", "Ramen"],
    ["Tacos", "Ramen", "Pizza"],
    ["Ramen", "Tacos", "Pizza"]
]

const RULES: readonly { readonly label: string; readonly rule: VotingRule }[] = [
    { label: "Plurality", rule: { kind: "plurality" } },
    { label: "Borda (2/1/0)", rule: { kind: "borda", weights: [2, 1, 0] } },
    { label: "Instant-runoff", rule: { kind: "irv" } },
    { label: "Condorcet", rule: { kind: "condorcet" } }
]

export function ElectionLife({ onDone, onRetry }: { onDone: () => void; onRetry: () => void }) {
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
            top={<LabTopBar title="Fair Elections" detail="Live vote" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onDone}>
                        Done
                    </Button>
                    <Button tone="bare" width="full" onClick={onRetry}>
                        Test another rule
                    </Button>
                </div>
            }
        >
            <Kicker>Try it on a real vote</Kicker>
            <h2 className="mt-3 font-semibold text-[26px] leading-tight tracking-tight">
                Same ballots, four different rules
            </h2>
            <p className="mt-3 text-[16px] text-ink-soft leading-snug">
                Adjust the ranked ballots below for a group dinner vote and watch how Plurality,
                Borda, Instant-runoff, and Condorcet can disagree on the exact same voters.
            </p>

            <div className="mt-4 flex flex-col gap-2">
                {RANKINGS.map((ranking, i) => {
                    const idx = i as 0 | 1 | 2
                    return (
                        <div
                            key={ranking.join(">")}
                            className="flex items-center justify-between gap-2 rounded-tile border border-rule px-3 py-2"
                        >
                            <span className="font-mono text-sm">{ranking.join(" > ")}</span>
                            <div className="flex items-center gap-2 font-mono">
                                <button
                                    type="button"
                                    aria-label={`Remove ${ranking.join(" > ")} voter`}
                                    onClick={() => adjust(idx, -1)}
                                    className="min-h-11 min-w-11 rounded-tile border border-rule"
                                >
                                    −
                                </button>
                                <span className="w-6 text-center tabular-nums">{counts[idx]}</span>
                                <button
                                    type="button"
                                    aria-label={`Add ${ranking.join(" > ")} voter`}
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

            <dl className="mt-4 grid grid-cols-2 gap-2">
                {RULES.map(({ label, rule }) => (
                    <div key={label} className="rounded-tile border border-rule p-3">
                        <dt className="text-ink-soft text-xs">{label}</dt>
                        <dd className="mt-1 font-mono font-semibold text-base">
                            {evaluateRule(election, rule).winner}
                        </dd>
                    </div>
                ))}
            </dl>

            <p className="mt-4 font-mono text-ink-soft text-xs">Source: {arrow.label}</p>
        </Screen>
    )
}
