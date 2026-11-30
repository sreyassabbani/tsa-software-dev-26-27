import { useState } from "react"
import { Button } from "@/components/ui/button"
import { runClassVote, sampleClassElection } from "@/labs/fair-elections/class-vote"

export function ClassVote() {
    const [counts, setCounts] = useState<readonly number[]>(() =>
        sampleClassElection.groups.map((group) => group.count)
    )
    const groups = sampleClassElection.groups.map((group, index) => ({
        ...group,
        count: counts[index] ?? 0
    }))
    const result = runClassVote(sampleClassElection.candidates, groups)

    return (
        <section className="mt-6 border-rule border-t pt-4" aria-labelledby="class-vote-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="class-vote-heading" className="editorial-sub">
                    Class ranked vote
                </h2>
                <span className="font-mono text-xs text-ink-soft">
                    Sample ballots · {result.totalBallots} votes
                </span>
            </div>
            <p className="mt-2 max-w-prose text-sm text-ink-soft">
                Enter your class’s ballot counts for each ranking order and compare which choice
                wins under five different counting rules.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    {groups.map((group, index) => (
                        <label
                            key={group.ranking.join(">")}
                            className="paper-slip flex items-center justify-between gap-3 text-sm"
                        >
                            <span>{group.ranking.join(" › ")}</span>
                            <input
                                type="number"
                                min={0}
                                max={999}
                                value={group.count}
                                onChange={(event) => {
                                    const next = Math.max(0, Number(event.target.value) || 0)
                                    setCounts((curr) => curr.with(index, next))
                                }}
                                className="field w-20 text-center font-mono"
                            />
                        </label>
                    ))}
                    <Button
                        tone="bare"
                        onClick={() =>
                            setCounts(sampleClassElection.groups.map((group) => group.count))
                        }
                    >
                        Reset sample counts
                    </Button>
                </div>
                <div className="paper-slip space-y-2 text-sm">
                    <h3 className="font-semibold">
                        {result.totalBallots === 0
                            ? "Add at least one ballot"
                            : result.rulesSplit
                              ? "The rules pick different winners"
                              : "All five rules agree"}
                    </h3>
                    <ul className="space-y-1">
                        {result.outcomes.map((outcome) => (
                            <li
                                key={outcome.id}
                                className="flex items-center justify-between gap-2"
                            >
                                <span className="text-ink-soft">{outcome.label}</span>
                                <span className="font-mono font-semibold">{outcome.winner}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    )
}
