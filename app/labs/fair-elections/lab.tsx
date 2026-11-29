import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useState } from "react"
import {
    loadProgress,
    markLabCompleted,
    recordToolkitEntry,
    saveFairElectionsDraft
} from "@/app/lib/progress"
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
              ? `Points: ${rule.weights.join(", ")}`
              : rule.kind === "irv"
                ? "Drop last place, recount"
                : rule.kind === "condorcet"
                  ? "Head-to-head matchups"
                  : `Approve top ${rule.topK === 2 ? "two" : rule.topK}`
    return [label, `Picks ${burlingtonWinner} in Burlington`]
}

export function FairElectionsLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [rule, setRule] = useState<VotingRule>({ kind: "plurality" })
    const [lastInvention, setLastInvention] = useState<ElectionInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const draft = loadProgress().fairElections
        if (draft) {
            const invention = createInvention(draft.rule)
            setRule(draft.rule)
            setRevealPlayed(draft.revealPlayed ?? false)
            if (draft.stage === "opening") {
                setState(startFlow(draft.era))
            } else if (draft.stage === "applying") {
                setState({ stage: "applying", attempts: draft.attempts })
            } else if (draft.stage === "judged" || draft.stage === "revealing") {
                // Recompute the actual verdict from the validated rule; never trust stored verdict data.
                const outcome = arsenal.attack(invention, draft.era)
                const found = recognize(invention, families)
                setLastInvention(invention)
                setPending({ outcome, found })
                setState(
                    draft.stage === "revealing"
                        ? {
                              stage: "revealing",
                              era: draft.era,
                              attempts: draft.attempts,
                              outcome,
                              found
                          }
                        : {
                              stage: "judged",
                              era: draft.era,
                              attempts: draft.attempts,
                              outcome,
                              found
                          }
                )
            } else {
                setState({ stage: "inventing", era: draft.era, attempts: draft.attempts })
            }
        }
        setReady(true)
    }, [])

    useEffect(() => {
        if (!ready || state.stage === "finished") return
        saveFairElectionsDraft({
            stage: state.stage === "attacking" ? "inventing" : state.stage,
            era: "era" in state ? state.era : firstEra,
            attempts: "attempts" in state ? state.attempts : 0,
            rule,
            revealPlayed
        })
    }, [ready, state, rule, revealPlayed])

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
                                title="Who beats whom, one-on-one"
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
                                        { label: "Beats everyone", value: ev.condorcetWinner },
                                        { label: "Your rule", value: ev.ruleWinner }
                                    ]}
                                    explanation={`Found after ${ev.checked} elections. Against any one rival, more voters prefer ${ev.condorcetWinner}. Your rule picks ${ev.ruleWinner} anyway.`}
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
                                        { label: "Winner before", value: ev.originalWinner },
                                        { label: `Drop ${ev.droppedLoser}`, value: ev.newWinner }
                                    ]}
                                    explanation={`${ev.droppedLoser} wasn’t winning. Taking ${ev.droppedLoser} off the ballot changes the winner from ${ev.originalWinner} to ${ev.newWinner}.`}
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
                                    Next test: {next.name.toLowerCase()}
                                </Button>
                            ) : null}
                            <Button
                                tone={next ? "bare" : "primary"}
                                width="full"
                                onClick={() => dispatch({ type: "reveal" })}
                            >
                                {next ? "Stop here" : "Try your own vote"}
                            </Button>
                        </div>
                    }
                >
                    <p className="font-mono text-pass text-xs uppercase tracking-wider">
                        ✓ Passed every test so far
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
                                    Picks the same winners as theirs in every test election.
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
                                Try your own vote
                            </Button>
                            {state.found.kind === "recognized" ? (
                                <Button
                                    tone="bare"
                                    width="full"
                                    onClick={() => setRevealPlayed(false)}
                                >
                                    Watch again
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
                                Tested on Burlington 2009 and the small elections that trip up other
                                rules.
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
