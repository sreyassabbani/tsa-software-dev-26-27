import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useState } from "react"
import {
    loadProgress,
    markLabCompleted,
    recordToolkitEntry,
    saveTornQrDraft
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
    type CodeStep,
    createInvention,
    cruxFor,
    type FlipEvidence,
    families,
    firstEra,
    open,
    type QrFamilyId,
    type QrInvention,
    revealFor
} from "@/labs/torn-qr"
import { BitFlipView } from "./bit-strip"
import { QrLife } from "./life"
import { QrWorkbench } from "./workbench"

type Outcome = AttackOutcome<QrInvention, FlipEvidence>
type Found = Recognition<QrInvention>
type State = FlowState<Outcome, Found>

const knowsAt = (era: number) =>
    arsenal
        .knownAt(era)
        .map((t) => t.name.toLowerCase())
        .join(" and ")

function describeSteps(steps: readonly CodeStep[], codewordLength: number): readonly string[] {
    const lines = steps.map((step) => {
        if (step.kind === "repeat") return `Repeat every bit ${step.times}×`
        if (step.kind === "grid-parity") return "2×2 row + column parity"
        return `Check bit for bits ${step.covers.map((i) => i + 1).join(", ")}`
    })
    return [...lines, `Sends ${codewordLength} bits for every 4`]
}

export function TornQrLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [steps, setSteps] = useState<readonly CodeStep[]>([])
    const [lastInvention, setLastInvention] = useState<QrInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const draft = loadProgress().tornQr
        if (draft) {
            const made = createInvention(draft.steps)
            setSteps(draft.steps)
            setRevealPlayed(draft.revealPlayed ?? false)
            if (draft.stage === "opening") {
                setState(startFlow(draft.era))
            } else if (draft.stage === "applying") {
                setState({ stage: "applying", attempts: draft.attempts })
            } else if (draft.stage === "judged" || draft.stage === "revealing") {
                if (made.kind === "valid") {
                    const outcome = arsenal.attack(made.invention, draft.era)
                    const found = recognize(made.invention, families)
                    setLastInvention(made.invention)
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
            } else {
                // An attack may have been interrupted. Resume before it, without showing a verdict.
                setState({ stage: "inventing", era: draft.era, attempts: draft.attempts })
            }
        }
        setReady(true)
    }, [])

    useEffect(() => {
        if (!ready || state.stage === "finished") return
        saveTornQrDraft({
            stage: state.stage === "attacking" ? "inventing" : state.stage,
            era: "era" in state ? state.era : firstEra,
            attempts: "attempts" in state ? state.attempts : 0,
            steps,
            revealPlayed
        })
    }, [ready, state, steps, revealPlayed])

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
            const made = createInvention(steps)
            if (made.kind !== "valid") return
            const outcome = arsenal.attack(made.invention, era)
            const found = recognize(made.invention, families)
            setLastInvention(made.invention)
            setPending({ outcome, found })

            recordToolkitEntry({
                id: `torn-qr:${found.kind === "recognized" ? found.family.id : "custom"}`,
                labId: "torn-qr",
                labTitle: "Torn QR Codes",
                summary: describeSteps(steps, made.invention.codewordLength).join(" · "),
                predecessor:
                    found.kind === "recognized"
                        ? `${found.family.name} (${found.family.year})`
                        : "Custom error-correcting rule",
                status:
                    outcome.kind === "broken"
                        ? `Broken by ${outcome.technique.name.toLowerCase()} (${outcome.technique.year})`
                        : `Held in ${era}`
            })

            if (advanceEvent) {
                dispatch(advanceEvent)
            } else {
                dispatch({ type: "submit" })
            }
            if (outcome.kind === "survived") {
                dispatch({ type: "judge", outcome, found })
            }
        },
        [steps, dispatch]
    )

    const era = "era" in state ? state.era : firstEra

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <QrWorkbench
                    steps={steps}
                    era={String(era)}
                    knows={knowsAt(era)}
                    onChange={setSteps}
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
            const yoursLines = describeSteps(steps, lastInvention?.codewordLength ?? 4)
            if (outcome.kind === "broken") {
                const ev = outcome.evidence
                const spots = ev.flippedIndices.map((i) => `#${i + 1}`).join(", ")
                return (
                    <Screen
                        top={<LabTopBar title="Torn QR Codes" detail={String(era)} />}
                        dock={
                            <div className="flex flex-col gap-2">
                                <Button width="full" onClick={() => dispatch({ type: "repair" })}>
                                    Repair it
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
                            <BitFlipView evidence={ev} />
                            <FailurePanel
                                technique={{
                                    name: outcome.technique.name,
                                    by: outcome.technique.by,
                                    when: outcome.technique.when ?? String(outcome.technique.year)
                                }}
                                rows={[
                                    { label: "Your message", value: ev.input },
                                    { label: "What you sent", value: ev.sent },
                                    { label: `After bit ${spots} flipped`, value: ev.corrupted },
                                    {
                                        label: "Receiver read",
                                        value:
                                            ev.result === "ambiguous"
                                                ? "Can’t tell"
                                                : (ev.decodedAs ?? "The wrong message")
                                    }
                                ]}
                                explanation={
                                    ev.result === "ambiguous"
                                        ? `Found on try ${ev.checked}. The receiver noticed something changed, but two of your messages were equally close to what arrived, so it couldn’t pick.`
                                        : `Found on try ${ev.checked}. After bit ${spots} flipped, what arrived looked more like ${ev.decodedAs} than ${ev.input}, so the receiver “fixed” it into the wrong message.`
                                }
                            />
                        </div>
                    </Screen>
                )
            }

            const next = outcome.nextThreat
            return (
                <Screen
                    top={<LabTopBar title="Torn QR Codes" detail={String(era)} />}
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
                                    Now flip two at once
                                </Button>
                            ) : null}
                            <Button
                                tone={next ? "bare" : "primary"}
                                width="full"
                                onClick={() => dispatch({ type: "reveal" })}
                            >
                                {next ? "Stop here" : "Where it runs today"}
                            </Button>
                        </div>
                    }
                >
                    <p className="font-mono text-pass text-xs uppercase tracking-wider">
                        ✓ Every single flip was fixed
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
                                    {yoursLines.map((line, i) => (
                                        // biome-ignore lint/suspicious/noArrayIndexKey: lines may repeat
                                        <li key={`${line}-${i}`}>{line}</li>
                                    ))}
                                </ul>
                            }
                            theirs={
                                <p className="text-ink-soft text-sm">
                                    Same shape as yours: {lastInvention?.codewordLength} bits sent,
                                    and any two messages differ in at least{" "}
                                    {lastInvention?.minDistance} bits.
                                </p>
                            }
                        />
                    </div>
                    {next ? (
                        <p className="mt-6 text-[15px] text-ink-soft leading-snug">
                            A bigger smudge can flip two bits at once. I’ll try every pair.
                        </p>
                    ) : (
                        <p className="mt-6 text-[15px] text-ink-soft leading-snug">
                            It survived two flips at once too. Real QR codes do this without making
                            the message five times longer.
                        </p>
                    )}
                </Screen>
            )
        }
        case "revealing": {
            const yoursLines = describeSteps(steps, lastInvention?.codewordLength ?? 4)
            if (state.found.kind === "recognized" && !revealPlayed) {
                return (
                    <ScenePlayer
                        timeline={revealFor(state.found.family.id as QrFamilyId, yoursLines)}
                        onClose={() => setRevealPlayed(true)}
                    />
                )
            }
            return (
                <Screen
                    top={<LabTopBar title="Torn QR Codes" detail="Predecessor" />}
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
                                {yoursLines.map((line, i) => (
                                    // biome-ignore lint/suspicious/noArrayIndexKey: lines may repeat
                                    <li key={`${line}-${i}`}>{line}</li>
                                ))}
                            </ul>
                        }
                        theirs={
                            <p className="text-ink-soft text-sm">
                                Checked against all 16 possible 4-bit messages.
                            </p>
                        }
                    />
                </Screen>
            )
        }
        case "applying":
            return (
                <QrLife
                    onDone={() => {
                        markLabCompleted("torn-qr")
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
