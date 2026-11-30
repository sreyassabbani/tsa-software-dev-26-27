import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useState } from "react"
import { loadProgress, markLabCompleted, saveShorterMessagesDraft } from "@/app/lib/progress"
import { FailurePanel } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import {
    arsenal,
    type CodeTable,
    type CompressionFamilyId,
    type CompressionInvention,
    cruxFor,
    firstEra,
    open,
    revealFor,
    SAMPLE_NOTE,
    SYMBOLS
} from "@/labs/shorter-messages"
import {
    type CompressionFound,
    type CompressionOutcome,
    failureExplanation,
    failureRows,
    judge,
    nextAttackLabel,
    passedEveryAttack
} from "@/labs/shorter-messages/verdict"
import { CompressionVisual } from "./collision-view"
import { CompressionLife } from "./life"
import { SurvivalHeading } from "./survival-heading"
import { recordCodeInToolkit } from "./toolkit-entry"
import { CompressionWorkbench } from "./workbench"

type Outcome = CompressionOutcome
type Found = CompressionFound
type State = FlowState<Outcome, Found>

const knowsAt = (era: number) =>
    arsenal
        .knownAt(era)
        .map((t) => t.name.toLowerCase())
        .join(" and ")

/** History's side of the comparison, taken from the reveal so the two can't drift apart. */
function Theirs({ family }: { family: CompressionFamilyId }) {
    const compare = revealFor(family, []).scenes.find(({ visual }) => visual.kind === "compare")
    if (compare?.visual.kind !== "compare") return null
    return (
        <ul className="flex flex-col gap-1 text-sm">
            {compare.visual.right.rows.map((row) => (
                <li key={row}>{row}</li>
            ))}
        </ul>
    )
}

function summarizeTable(table: CodeTable): readonly string[] {
    return SYMBOLS.map((sym) => `${sym} → ${table[sym] ?? "?"}`)
}

export function ShorterMessagesLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [table, setTable] = useState<CodeTable>(() => ({}))
    const [lastInvention, setLastInvention] = useState<CompressionInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const draft = loadProgress().shorterMessages
        if (draft) {
            const verdict = judge(draft.table, draft.era)
            setTable(draft.table)
            setRevealPlayed(draft.revealPlayed ?? false)
            if (draft.stage === "opening") {
                setState(startFlow(draft.era))
            } else if (draft.stage === "applying") {
                setState({ stage: "applying", attempts: draft.attempts })
            } else if (
                (draft.stage === "judged" || draft.stage === "revealing") &&
                verdict.kind === "judged"
            ) {
                const { outcome, found } = verdict
                setLastInvention(verdict.invention)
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
                // Incomplete input and interrupted attacks resume in the workbench.
                setState({ stage: "inventing", era: draft.era, attempts: draft.attempts })
            }
        }
        setReady(true)
    }, [])

    useEffect(() => {
        if (!ready || state.stage === "finished") return
        saveShorterMessagesDraft({
            stage: state.stage === "attacking" ? "inventing" : state.stage,
            era: "era" in state ? state.era : firstEra,
            attempts: "attempts" in state ? state.attempts : 0,
            table,
            revealPlayed
        })
    }, [ready, state, table, revealPlayed])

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
            const verdict = judge(table, era)
            if (verdict.kind !== "judged") return
            const { outcome, found } = verdict
            setLastInvention(verdict.invention)
            setPending({ outcome, found })

            if (advanceEvent) dispatch(advanceEvent)
            else dispatch({ type: "submit" })
            if (outcome.kind === "survived") {
                dispatch({ type: "judge", outcome, found })
            }
        },
        [table, dispatch]
    )

    // The toolkit keeps what history called the code, so it is written only once the
    // learner has chosen to see the reveal, never while the method is still theirs to find.
    const reveal = (outcome: Outcome, found: Found) => {
        if (lastInvention) recordCodeInToolkit({ invention: lastInvention, outcome, found, era })
        dispatch({ type: "reveal" })
    }

    const era = "era" in state ? state.era : firstEra

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <CompressionWorkbench
                    table={table}
                    era={String(era)}
                    knows={knowsAt(era)}
                    onChange={setTable}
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
            const yoursLines = summarizeTable(table)
            if (outcome.kind === "broken") {
                const ev = outcome.evidence
                return (
                    <Screen
                        top={<LabTopBar title="Shorter Messages" detail={String(era)} />}
                        dock={
                            <div className="flex flex-col gap-2">
                                <Button width="full" onClick={() => dispatch({ type: "repair" })}>
                                    Repair it
                                </Button>
                                <Button
                                    tone="bare"
                                    width="full"
                                    onClick={() => reveal(outcome, found)}
                                >
                                    Who invented this?
                                </Button>
                            </div>
                        }
                    >
                        <div className="flex flex-col gap-4">
                            <CompressionVisual evidence={ev} table={table} />
                            <FailurePanel
                                technique={{
                                    name: outcome.technique.name,
                                    by: outcome.technique.by,
                                    when: outcome.technique.when ?? String(outcome.technique.year)
                                }}
                                rows={failureRows(ev)}
                                explanation={failureExplanation(ev)}
                            />
                        </div>
                    </Screen>
                )
            }

            const next = outcome.nextThreat
            return (
                <Screen
                    top={<LabTopBar title="Shorter Messages" detail={String(era)} />}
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
                                    {lastInvention ? nextAttackLabel(lastInvention) : "Next attack"}
                                </Button>
                            ) : null}
                            <Button
                                tone={next ? "bare" : "primary"}
                                width="full"
                                onClick={() => reveal(outcome, found)}
                            >
                                {next ? "Stop here" : "Where it runs today"}
                            </Button>
                        </div>
                    }
                >
                    <SurvivalHeading
                        uniquelyDecodable={lastInvention?.uniquelyDecodable === true}
                    />
                    {passedEveryAttack(outcome) ? (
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
                                    {yoursLines.slice(0, 4).map((line) => (
                                        <li key={line}>{line}</li>
                                    ))}
                                </ul>
                            }
                            theirs={
                                found.kind === "recognized" ? (
                                    <Theirs family={found.family.id as CompressionFamilyId} />
                                ) : undefined
                            }
                        />
                    ) : null}
                    <p className="mt-6 text-sm">
                        Your code sends the sample passage in {lastInvention?.totalBits} bits.
                        {lastInvention && passedEveryAttack(outcome)
                            ? ` The shortest possible is ${lastInvention.optimalBits}.`
                            : null}
                    </p>
                    <p className="mt-2 break-words font-mono text-ink-soft text-xs">
                        {SAMPLE_NOTE}
                    </p>
                </Screen>
            )
        }
        case "revealing": {
            const yoursLines = summarizeTable(table)
            if (state.found.kind === "recognized" && !revealPlayed) {
                return (
                    <ScenePlayer
                        timeline={revealFor(
                            state.found.family.id as CompressionFamilyId,
                            yoursLines
                        )}
                        onClose={() => setRevealPlayed(true)}
                    />
                )
            }
            return (
                <Screen
                    top={<LabTopBar title="Shorter Messages" detail="Predecessor" />}
                    dock={
                        <div className="flex flex-col gap-2">
                            <Button width="full" onClick={() => dispatch({ type: "apply" })}>
                                Where it runs today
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
                                {yoursLines.slice(0, 4).map((line) => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ul>
                        }
                        theirs={
                            state.found.kind === "recognized" ? (
                                <Theirs family={state.found.family.id as CompressionFamilyId} />
                            ) : undefined
                        }
                    />
                </Screen>
            )
        }
        case "applying":
            return (
                <CompressionLife
                    onDone={() => {
                        markLabCompleted("shorter-messages")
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
