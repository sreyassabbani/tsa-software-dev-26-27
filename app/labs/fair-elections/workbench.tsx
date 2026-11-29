import { useMemo } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Tally } from "@/components/stage/tally"
import { Button } from "@/components/ui/button"
import { ChoiceButton } from "@/components/ui/choice-button"
import {
    BURLINGTON_FINALISTS,
    blocks,
    burlingtonSource,
    evaluateRule,
    type VotingRule
} from "@/labs/fair-elections"
import { PairwiseGrid } from "./pairwise-grid"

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

    const controls = (
        <div className="choice-grid">
            {blocks.map((block) => {
                const active = rule.kind === block.id
                return (
                    <ChoiceButton
                        key={block.id}
                        type="button"
                        onClick={() => selectKind(block.id)}
                        aria-pressed={active}
                        description={block.summary}
                    >
                        {block.name}
                    </ChoiceButton>
                )
            })}
        </div>
    )

    const dock = (
        <div className="workbench-actions">
            <Button width="full" onClick={onTest}>
                Test it
            </Button>
        </div>
    )

    return (
        <Screen width="wide" top={<LabTopBar title="Fair Elections" detail={era} />} dock={dock}>
            <h1 className="editorial-title">Choose how to count the votes</h1>
            <div className="workbench">
                <section aria-labelledby="rule-head">
                    <Kicker id="rule-head">Ways to count</Kicker>
                    <div className="mt-3">{controls}</div>
                    {rule.kind === "borda" ? (
                        <div className="mt-4 border-rule border-t pt-3">
                            <p className="font-semibold text-sm">Points for each place</p>
                            <div className="mt-3 flex flex-wrap gap-3">
                                {([0, 1, 2] as const).map((rank) => (
                                    <div
                                        key={rank}
                                        className="flex items-center gap-1.5 font-mono text-sm"
                                    >
                                        <span className="text-ink-soft">
                                            {["1st", "2nd", "3rd"][rank]}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label={`Fewer points for place ${rank + 1}`}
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
                                            aria-label={`More points for place ${rank + 1}`}
                                            onClick={() => updateWeight(rank, 1)}
                                            className="min-h-11 min-w-11 rounded-tile border border-rule"
                                        >
                                            +
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </section>

                <div className="workbench-evidence">
                    <section aria-labelledby="burlington-preview">
                        <Kicker id="burlington-preview">
                            Burlington’s 2009 ballots, rebuilt from the official counts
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
                                title="Who beats whom, one-on-one"
                            />
                        </div>
                    </section>

                    <div className="mt-6 mb-2">
                        <AdversaryLine
                            era={era}
                            line="I’ll search for a small election where your rule picks someone unfair."
                            knows={knows}
                        />
                    </div>
                </div>
            </div>
        </Screen>
    )
}
