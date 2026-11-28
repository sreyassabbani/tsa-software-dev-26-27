import { useMemo } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Tally } from "@/components/stage/tally"
import { Button } from "@/components/ui/button"
import {
    BURLINGTON_2009_TOTAL_BALLOTS,
    BURLINGTON_FINALISTS,
    blocks,
    burlingtonSource,
    evaluateRule,
    type VotingRule
} from "@/labs/fair-elections"
import { PairwiseGrid } from "./pairwise-grid"

function describeRule(rule: VotingRule): string {
    switch (rule.kind) {
        case "plurality":
            return "Most 1st-place votes"
        case "borda":
            return `Points per rank: ${rule.weights[0]} / ${rule.weights[1]} / ${rule.weights[2]}`
        case "irv":
            return "Eliminate last place and recount"
        case "condorcet":
            return "Head-to-head round-robin matchups"
        case "approval":
            return `Approve every voter’s top ${rule.topK} choices`
    }
}

export function ElectionWorkbench({
    rule,
    era,
    knows,
    onChange,
    onTest
}: {
    rule: VotingRule
    era: string
    knows: string
    onChange: (rule: VotingRule) => void
    onTest: () => void
}) {
    const result = useMemo(() => evaluateRule(BURLINGTON_FINALISTS, rule), [rule])

    const selectKind = (kind: VotingRule["kind"]) => {
        if (kind === "borda") onChange({ kind: "borda", weights: [2, 1, 0] })
        else if (kind === "approval") onChange({ kind: "approval", topK: 2 })
        else onChange({ kind })
    }

    const updateWeight = (index: 0 | 1 | 2, delta: number) => {
        if (rule.kind !== "borda") return
        const next: [number, number, number] = [...rule.weights]
        next[index] = Math.max(0, Math.min(10, next[index] + delta))
        onChange({ kind: "borda", weights: next })
    }

    const dock = (
        <>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {blocks.map((block) => {
                    const active = rule.kind === block.id
                    return (
                        <button
                            key={block.id}
                            type="button"
                            onClick={() => selectKind(block.id)}
                            className={`min-h-11 rounded-tile border px-3 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                                active
                                    ? "border-accent bg-accent-soft text-accent"
                                    : "border-rule bg-paper hover:bg-paper-deep"
                            }`}
                        >
                            <span className="block font-medium">{block.name}</span>
                            <span className="block text-ink-soft text-xs">{block.summary}</span>
                        </button>
                    )
                })}
            </div>
            <Button width="full" className="mt-3" onClick={onTest}>
                Search for paradoxes
            </Button>
        </>
    )

    return (
        <Screen top={<LabTopBar title="Fair Elections" detail={era} />} dock={dock}>
            <section aria-labelledby="rule-head" className="mt-2">
                <Kicker id="rule-head">Your voting rule</Kicker>
                <div className="mt-3 rounded-tile border border-rule p-3">
                    <p className="font-medium text-[15px]">{describeRule(rule)}</p>
                    {rule.kind === "borda" ? (
                        <div className="mt-3 flex flex-wrap gap-3">
                            {([0, 1, 2] as const).map((rank) => (
                                <div
                                    key={rank}
                                    className="flex items-center gap-1.5 font-mono text-sm"
                                >
                                    <span className="text-ink-soft">#{rank + 1}:</span>
                                    <button
                                        type="button"
                                        aria-label={`Decrease rank ${rank + 1} points`}
                                        onClick={() => updateWeight(rank, -1)}
                                        className="min-h-11 min-w-11 rounded-tile border border-rule"
                                    >
                                        −
                                    </button>
                                    <span className="w-6 text-center tabular-nums">
                                        {rule.weights[rank]}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label={`Increase rank ${rank + 1} points`}
                                        onClick={() => updateWeight(rank, 1)}
                                        className="min-h-11 min-w-11 rounded-tile border border-rule"
                                    >
                                        +
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : null}
                </div>
            </section>

            <section aria-labelledby="burlington-preview" className="mt-6">
                <Kicker id="burlington-preview">
                    Live on Burlington 2009 ({BURLINGTON_2009_TOTAL_BALLOTS.toLocaleString()}{" "}
                    ballots)
                </Kicker>
                <p className="mt-2 font-semibold text-lg">
                    Your rule picks <span className="text-accent">{result.winner}</span>
                </p>
                <div className="mt-3 flex flex-col gap-3">
                    <Tally
                        entries={result.scores.map((s) => ({
                            label: s.candidate.split(" ").at(-1) ?? s.candidate,
                            count: Math.round(s.score)
                        }))}
                        highlight={result.winner.split(" ").at(-1)}
                        caption={burlingtonSource.label}
                    />
                    <PairwiseGrid
                        election={BURLINGTON_FINALISTS}
                        title="Head-to-head matchups (same ballots)"
                    />
                </div>
            </section>

            <div className="mt-6 mb-2">
                <AdversaryLine
                    era={era}
                    line="Pick your rule. I’ll search for an election where it breaks."
                    knows={knows}
                />
            </div>
        </Screen>
    )
}
