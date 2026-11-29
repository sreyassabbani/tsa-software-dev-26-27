import { useNavigate } from "@tanstack/react-router"
import { useCallback, useState } from "react"
import { markLabCompleted, recordToolkitEntry } from "@/app/lib/progress"
import { FailurePanel } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { AttackOutcome } from "@/engine/adversary"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { type Recognition, recognize } from "@/engine/recognition"
import {
    arsenal,
    createInvention,
    cruxFor,
    type ElectionFamilyId,
    type ElectionInvention,
    families,
    firstEra,
    open,
    type ParadoxEvidence,
    revealFor,
    type VotingRule
} from "@/labs/fair-elections"
import { ElectionLife } from "./life"
import { PairwiseGrid } from "./pairwise-grid"
import { ElectionWorkbench } from "./workbench"

type Outcome = AttackOutcome<ElectionInvention, ParadoxEvidence>
type Found = Recognition<ElectionInvention>
type State = FlowState<Outcome, Found>

const knowsAt = (era: number) =>
    arsenal
        .knownAt(era)
        .map((t) => t.name.toLowerCase())
        .join(" and ")

function summarizeRule(rule: VotingRule, burlingtonWinner: string): readonly string[] {
    const label =
        rule.kind === "plurality"
            ? "Most 1st-place votes"
            : rule.kind === "borda"
              ? `Points (${rule.weights.join("/")})`
              : rule.kind === "irv"
                ? "Drop last place & recount"
                : rule.kind === "condorcet"
                  ? "Head-to-head matchups"
                  : `Approve top ${rule.topK}`
    return [label, `Burlington 2009 → ${burlingtonWinner}`]
}

export function FairElectionsLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [rule, setRule] = useState<VotingRule>({ kind: "plurality" })
    const [lastInvention, setLastInvention] = useState<ElectionInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)

    const dispatch = useCallback((event: FlowEvent<Outcome, Found>) => {
        if (event.type === "reveal") setRevealPlayed(false)
        setState((current) => {
            const next = transition(current, event)
            if (!next.ok) throw new Error(next.reason)
            return next.state
        })
    }, [])

    const runAttack = useCallback(
        (era: number, advanceEvent?: FlowEvent<Outcome, Found>) => {
            const invention = createInvention(rule)
            const outcome = arsenal.attack(invention, era)
            const found = recognize(invention, families)
            setLastInvention(invention)
            setPending({ outcome, found })

            recordToolkitEntry({
                id: `fair-elections:${found.kind === "recognized" ? found.family.id : "custom"}`,
                labId: "fair-elections",
                labTitle: "Fair Elections",
                summary: summarizeRule(rule, invention.burlingtonWinner).join(" · "),
                predecessor:
                    found.kind === "recognized"
                        ? `${found.family.name} (${found.family.year})`
                        : "Custom voting rule",
                status:
                    outcome.kind === "broken"
                        ? `Broken by ${outcome.technique.name.toLowerCase()} (${outcome.technique.year})`
                        : `Held in ${era}`
            })

            if (advanceEvent) dispatch(advanceEvent)
            else dispatch({ type: "submit" })
            if (outcome.kind === "survived") {
                dispatch({ type: "judge", outcome, found })
            }
        },
        [rule, dispatch]
    )

    const era = "era" in state ? state.era : firstEra

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <ElectionWorkbench
                    rule={rule}
                    era={String(era)}
                    knows={knowsAt(era)}
                    onChange={setRule}
                    onTest={() => runAttack(era)}
                />
            )
        case "attacking":
            if (pending && pending.outcome.kind === "broken") {
                return (
                    <ScenePlayer
                        timeline={cruxFor(pending.outcome.evidence)}
                        onClose={() =>
                            dispatch({
                                type: "judge",
                                outcome: pending.outcome,
                                found: pending.found
                            })
                        }
                    />
                )
            }
            return null
        case "judged": {
            const { outcome, found } = state
            const yoursLines = summarizeRule(rule, lastInvention?.burlingtonWinner ?? "Kurt Wright")
            if (outcome.kind === "broken") {
                const ev = outcome.evidence
                const ballotSummary = ev.election.groups
                    .slice(0, 3)
                    .map((g) => `${g.count}× ${g.ranking.join(">")}`)
                    .join(" | ")
                return (
                    <Screen
                        top={<LabTopBar title="Fair Elections" detail={String(era)} />}
                        dock={
                            <div className="flex flex-col gap-2">
                                <Button width="full" onClick={() => dispatch({ type: "repair" })}>
                                    Try another rule
                                </Button>
                                <Button
                                    tone="bare"
                                    width="full"
                                    onClick={() => dispatch({ type: "reveal" })}
                                >
                                    Who invented this?
                                </Button>
                            </div>
                        }
                    >
                        <div className="flex flex-col gap-4">
                            <PairwiseGrid
                                election={ev.election}
                                title={`Head-to-head on ${ev.electionName}`}
                            />
                            {ev.kind === "condorcet-failure" ? (
                                <FailurePanel
                                    technique={{
                                        name: outcome.technique.name,
                                        by: outcome.technique.by,
                                        when:
                                            outcome.technique.when ?? String(outcome.technique.year)
                                    }}
                                    rows={[
                                        { label: "Election", value: ev.electionName },
                                        { label: "Ballots", value: ballotSummary },
                                        { label: "Beats-all", value: ev.condorcetWinner },
                                        { label: "Your rule", value: ev.ruleWinner }
                                    ]}
                                    explanation={`Found after checking ${ev.checked} small elections. ${ev.condorcetWinner} beats every opponent one-on-one, yet your rule picks ${ev.ruleWinner}.`}
                                />
                            ) : (
                                <FailurePanel
                                    technique={{
                                        name: outcome.technique.name,
                                        by: outcome.technique.by,
                                        when:
                                            outcome.technique.when ?? String(outcome.technique.year)
                                    }}
                                    rows={[
                                        { label: "Election", value: ev.electionName },
                                        { label: "Ballots", value: ballotSummary },
                                        { label: "Original winner", value: ev.originalWinner },
                                        { label: `Drop ${ev.droppedLoser}`, value: ev.newWinner }
                                    ]}
                                    explanation={`Dropping ${ev.droppedLoser} (who didn’t even win) flips the winner from ${ev.originalWinner} to ${ev.newWinner}. Kenneth Arrow proved in 1951 that no ranked voting rule avoids every paradox.`}
                                />
                            )}
                        </div>
                    </Screen>
                )
            }

            const next = outcome.nextThreat
            return (
                <Screen
                    top={<LabTopBar title="Fair Elections" detail={String(era)} />}
                    dock={
                        <div className="flex flex-col gap-2">
                            {next ? (
                                <Button
                                    width="full"
                                    onClick={() =>
                                        runAttack(next.year, {
                                            type: "advanceEra",
                                            era: next.year
                                        })
                                    }
                                >
                                    Face {next.when} ({next.name.toLowerCase()})
                                </Button>
                            ) : null}
                            <Button
                                tone={next ? "bare" : "primary"}
                                width="full"
                                onClick={() => dispatch({ type: "reveal" })}
                            >
                                {next ? "Stop here" : "Try a live vote"}
                            </Button>
                        </div>
                    }
                >
                    <p className="font-mono text-pass text-xs uppercase tracking-wider">
                        ✓ Survived {era}
                    </p>
                    <div className="mt-4">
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
                                <ul className="flex flex-col gap-1 font-mono text-sm">
                                    {yoursLines.map((line) => (
                                        <li key={line}>{line}</li>
                                    ))}
                                </ul>
                            }
                            theirs={
                                <p className="text-ink-soft text-sm">
                                    Matched by behavior across our diagnostic election suite.
                                </p>
                            }
                        />
                    </div>
                </Screen>
            )
        }
        case "revealing": {
            const yoursLines = summarizeRule(rule, lastInvention?.burlingtonWinner ?? "Kurt Wright")
            if (state.found.kind === "recognized" && !revealPlayed) {
                return (
                    <ScenePlayer
                        timeline={revealFor(state.found.family.id as ElectionFamilyId, yoursLines)}
                        onClose={() => setRevealPlayed(true)}
                    />
                )
            }
            return (
                <Screen
                    top={<LabTopBar title="Fair Elections" detail="Predecessor" />}
                    dock={
                        <div className="flex flex-col gap-2">
                            <Button width="full" onClick={() => dispatch({ type: "apply" })}>
                                Try a live ranked vote
                            </Button>
                            {state.found.kind === "recognized" ? (
                                <Button
                                    tone="bare"
                                    width="full"
                                    onClick={() => setRevealPlayed(false)}
                                >
                                    Replay story
                                </Button>
                            ) : null}
                        </div>
                    }
                >
                    <PredecessorCard
                        predecessor={
                            state.found.kind === "recognized"
                                ? {
                                      kind: "recognized",
                                      name: state.found.family.name,
                                      by: state.found.family.by,
                                      year: String(state.found.family.year)
                                  }
                                : { kind: "unknown" }
                        }
                        yours={
                            <ul className="flex flex-col gap-1 font-mono text-sm">
                                {yoursLines.map((line) => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ul>
                        }
                        theirs={
                            <p className="text-ink-soft text-sm">
                                Tested on Burlington 2009 and small paradox elections.
                            </p>
                        }
                    />
                </Screen>
            )
        }
        case "applying":
            return (
                <ElectionLife
                    onDone={() => {
                        markLabCompleted("fair-elections")
                        dispatch({ type: "finish" })
                        void navigate({ to: "/" })
                    }}
                    onRetry={() => setState({ stage: "inventing", era: firstEra, attempts: 0 })}
                />
            )
        case "finished":
            return null
    }
}
