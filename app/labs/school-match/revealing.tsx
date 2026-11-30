/**
 * The reveal, then the closing screen. SchoolLife ends on New York City's real
 * high-school match and one new case for the learner to try their thinking on.
 */
import { useState } from "react"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    describeMatchRule,
    followUpCase,
    type MatchFamilyId,
    type MatchInvention,
    nobel2012,
    nycMatch,
    revealFor
} from "@/labs/school-match"
import type { Found } from "./judged"

export function SchoolRevealing({
    found,
    invention,
    played,
    onPlayed,
    onReplay,
    onApply
}: {
    found: Found
    invention: MatchInvention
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
                    found.family.id as MatchFamilyId,
                    describeMatchRule(invention.rule)
                )}
                onClose={onPlayed}
            />
        )
    }
    return (
        <Screen
            top={<LabTopBar title="Who Gets Which School" detail="Predecessor" />}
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
                              year: String(found.family.year),
                              quote: {
                                  text: nobel2012.quote,
                                  citation: "Nobel Prize 2012 Press Release",
                                  source: nobel2012.source
                              }
                          }
                        : { kind: "unknown" }
                }
                yours={
                    <ul className="space-y-1 text-sm">
                        {describeMatchRule(invention.rule).map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                }
                theirs={
                    <p className="text-ink-soft text-sm">
                        Used in city high school matches and residency programs.
                    </p>
                }
            />
        </Screen>
    )
}

export function SchoolLife({ onDone, onRetry }: { onDone: () => void; onRetry: () => void }) {
    const [picked, setPicked] = useState<string>()
    const chosen = followUpCase.choices.find(({ id }) => id === picked)
    return (
        <Screen
            top={<LabTopBar title="Who Gets Which School" detail="Today" />}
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
                <h1 className="editorial-title">Every city school match</h1>
                <p className="max-w-prose text-ink-soft">
                    New York City adopted applicant-proposing deferred acceptance for its high
                    school match, giving students a reason to rank schools in their honest order.
                </p>
                <p className="text-xs text-ink-soft">
                    Source:{" "}
                    <a
                        href={nycMatch.source}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                    >
                        {nycMatch.label}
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
