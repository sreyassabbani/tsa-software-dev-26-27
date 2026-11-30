/**
 * The verdict, reveal and closing screens for ranking-web. A break is shown as the
 * page that won and the trusted page it beat, so the learner sees what went wrong
 * and works out the fix themselves.
 */
import { useState } from "react"
import { FailurePanel, type FailureRow } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { AttackOutcome } from "@/engine/adversary"
import type { Recognition } from "@/engine/recognition"
import {
    brinPage,
    describeRankRule,
    followUpCase,
    type RankEvidence,
    type RankFamilyId,
    type RankInvention,
    revealFor
} from "@/labs/ranking-web"

export type Outcome = AttackOutcome<RankInvention, RankEvidence>
export type Found = Recognition<RankInvention>

export function RankingJudged({
    invention,
    outcome,
    found,
    era,
    onRepair,
    onReveal
}: {
    invention: RankInvention
    outcome: Outcome
    found: Found
    era: string
    onRepair: () => void
    onReveal: () => void
}) {
    const top = <LabTopBar title="Ranking the Web" detail={era} />
    if (outcome.kind === "broken") {
        const rows: FailureRow[] = [
            { label: "Page #1", value: outcome.evidence.winner },
            { label: "Top score", value: String(outcome.evidence.ranking[0]?.score ?? 0) },
            { label: "Trusted page", value: outcome.evidence.graph.trustedTop }
        ]
        const explanation =
            outcome.evidence.kind === "spam-ring"
                ? `${outcome.evidence.graph.spamPages.filter((page) => page !== outcome.evidence.winner).length} fake pages pointed only at ${outcome.evidence.winner}, beating ${outcome.evidence.graph.trustedTop} even though no trusted page linked to it.`
                : `${outcome.evidence.winner} and its partner only link back and forth, trapping the score inside a dead-end loop.`
        return (
            <Screen
                top={top}
                dock={
                    <div className="flex flex-col gap-2">
                        <Button width="full" onClick={onRepair}>
                            Change your rule
                        </Button>
                        <Button tone="bare" width="full" onClick={onReveal}>
                            Who invented this?
                        </Button>
                    </div>
                }
            >
                <FailurePanel
                    technique={{
                        ...outcome.technique,
                        when: outcome.technique.when ?? String(outcome.technique.year)
                    }}
                    rows={rows}
                    explanation={explanation}
                />
            </Screen>
        )
    }

    // Both of Snag's attacks date from 1998, so a rule that survives has no later era to face.
    return (
        <Screen
            top={top}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onReveal}>
                        Where it runs today
                    </Button>
                    <Button tone="bare" width="full" onClick={onRepair}>
                        Try another rule
                    </Button>
                </div>
            }
        >
            <PredecessorCard
                predecessor={
                    found.kind === "recognized"
                        ? {
                              kind: "recognized",
                              name: found.family.name,
                              by: found.family.by,
                              year: String(found.family.year)
                          }
                        : { kind: "unknown" }
                }
                yours={
                    <ul className="space-y-1 text-sm">
                        {describeRankRule(invention.rule).map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                }
                theirs={
                    <p className="text-ink-soft text-sm">
                        Ranked {invention.sampleRanking[0]?.page} #1 while resisting fake link rings
                        and closed loops.
                    </p>
                }
            />
        </Screen>
    )
}

export function RankingRevealing({
    found,
    invention,
    played,
    onPlayed,
    onReplay,
    onApply
}: {
    found: Found
    invention: RankInvention
    played: boolean
    onPlayed: () => void
    onReplay: () => void
    onApply: () => void
}) {
    // The story plays once, then gives way to the side-by-side card; the lab owns `played`
    // so "Replay story" can reset it.
    if (found.kind === "recognized" && !played) {
        return (
            <ScenePlayer
                timeline={revealFor(
                    found.family.id as RankFamilyId,
                    describeRankRule(invention.rule)
                )}
                onClose={onPlayed}
            />
        )
    }
    return (
        <Screen
            top={<LabTopBar title="Ranking the Web" detail="Predecessor" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onApply}>
                        Where it runs today
                    </Button>
                    {found.kind === "recognized" ? (
                        <Button tone="bare" width="full" onClick={onReplay}>
                            Replay story
                        </Button>
                    ) : null}
                </div>
            }
        >
            <PredecessorCard
                predecessor={
                    found.kind === "recognized"
                        ? {
                              kind: "recognized",
                              name: found.family.name,
                              by: found.family.by,
                              year: String(found.family.year)
                          }
                        : { kind: "unknown" }
                }
                yours={
                    <ul className="space-y-1 text-sm">
                        {describeRankRule(invention.rule).map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                }
                theirs={
                    <p className="text-ink-soft text-sm">
                        Published in 1998; weights links by sender importance with a random jump.
                    </p>
                }
            />
        </Screen>
    )
}

export function RankingLife({ onDone, onRetry }: { onDone: () => void; onRetry: () => void }) {
    const [picked, setPicked] = useState<string>()
    const chosen = followUpCase.choices.find(({ id }) => id === picked)
    return (
        <Screen
            top={<LabTopBar title="Ranking the Web" detail="Today" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onDone}>
                        Back to labs
                    </Button>
                    <Button tone="bare" width="full" onClick={onRetry}>
                        Try another rule
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-4">
                <h1 className="editorial-title">Web search and citation networks</h1>
                <p className="max-w-prose text-ink-soft">
                    Link-flow ranking with random jumps shaped modern search engines, citation
                    analysis, and recommendation graphs.
                </p>
                <p className="text-xs text-ink-soft">
                    Source:{" "}
                    <a
                        href={brinPage.source}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                    >
                        {brinPage.label}
                    </a>
                </p>
                <section className="paper-slip flex flex-col gap-3" aria-label={followUpCase.title}>
                    <h2 className="font-semibold">{followUpCase.title}</h2>
                    <p className="text-sm">{followUpCase.prompt}</p>
                    <div className="flex flex-col gap-2">
                        {followUpCase.choices.map((choice) => (
                            <Button
                                key={choice.id}
                                tone={picked === choice.id ? "primary" : "quiet"}
                                onClick={() => setPicked(choice.id)}
                            >
                                {choice.label}
                            </Button>
                        ))}
                    </div>
                    {chosen ? (
                        <output className="text-sm font-medium">{chosen.feedback}</output>
                    ) : null}
                </section>
            </div>
        </Screen>
    )
}
