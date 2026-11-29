import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useState } from "react"
import {
    loadProgress,
    markLabCompleted,
    recordToolkitEntry,
    saveFairElectionsDraft
} from "@/app/lib/progress"
import { ScenePlayer } from "@/components/stage/scene-player"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { recognize } from "@/engine/recognition"
import {
    arsenal,
    createInvention,
    cruxFor,
    describeVotingRule,
    type ElectionFamilyId,
    type ElectionInvention,
    families,
    firstEra,
    open,
    revealFor
} from "@/labs/fair-elections"
import { chosenRule, startInvent } from "./invent"
import { type Found, JudgedScreen, type Outcome, RevealScreen } from "./judged"
import { ElectionLife } from "./life"
import { readDraft } from "./read-draft"
import { resume, saveInvent } from "./saved-draft"
import { ElectionWorkbench } from "./workbench"

type State = FlowState<Outcome, Found>

export function FairElectionsLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [invent, setInvent] = useState(startInvent)
    const [lastInvention, setLastInvention] = useState<ElectionInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const draft = loadProgress().fairElections
        if (draft) {
            const invent = readDraft(draft)?.invent ?? startInvent
            const resumed = resume(draft, invent)
            setInvent(invent)
            setLastInvention(resumed.invention)
            setRevealPlayed(draft.revealPlayed ?? false)
            setState(resumed.state)
        }
        setReady(true)
    }, [])

    useEffect(() => {
        // Saving before the saved work is loaded would overwrite it.
        if (!ready || state.stage === "finished") return
        saveFairElectionsDraft({
            stage: state.stage,
            era: "era" in state ? state.era : firstEra,
            attempts: state.stage === "opening" ? 0 : state.attempts,
            invent: saveInvent(invent),
            revealPlayed
        })
    }, [ready, state, invent, revealPlayed])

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
            const rule = chosenRule(invent)
            if (!rule) return
            const invention = createInvention(rule)
            const outcome = arsenal.attack(invention, era)
            const found = recognize(invention, families)
            setLastInvention(invention)
            setPending({ outcome, found })

            recordToolkitEntry({
                id: `fair-elections:${found.kind === "recognized" ? found.family.id : "custom"}`,
                labId: "fair-elections",
                labTitle: "Fair Elections",
                summary: [
                    ...describeVotingRule(rule),
                    `Picks ${invention.burlingtonWinner} in reconstructed Burlington`
                ].join(" "),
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
        [invent, dispatch]
    )

    const era = "era" in state ? state.era : firstEra

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <ElectionWorkbench
                    invent={invent}
                    era={String(era)}
                    onChange={setInvent}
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
        case "judged":
            if (!lastInvention) return null
            return (
                <JudgedScreen
                    invention={lastInvention}
                    outcome={state.outcome}
                    found={state.found}
                    era={String(era)}
                    onRepair={() => dispatch({ type: "repair" })}
                    onReveal={() => dispatch({ type: "reveal" })}
                    onNext={(year) => runAttack(year, { type: "advanceEra", era: year })}
                />
            )
        case "revealing": {
            if (!lastInvention) return null
            if (state.found.kind === "recognized" && !revealPlayed) {
                return (
                    <ScenePlayer
                        timeline={revealFor(
                            state.found.family.id as ElectionFamilyId,
                            describeVotingRule(lastInvention.rule)
                        )}
                        onClose={() => setRevealPlayed(true)}
                    />
                )
            }
            return (
                <RevealScreen
                    invention={lastInvention}
                    found={state.found}
                    onApply={() => dispatch({ type: "apply" })}
                    onReplay={() => setRevealPlayed(false)}
                />
            )
        }
        case "applying":
            return (
                <ElectionLife
                    onDone={(next) => {
                        markLabCompleted("fair-elections")
                        dispatch({ type: "finish" })
                        void navigate({ to: next })
                    }}
                    onRetry={() => setState({ stage: "inventing", era: firstEra, attempts: 0 })}
                />
            )
        case "finished":
            return null
    }
}
