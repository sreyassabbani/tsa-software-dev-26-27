import { useNavigate } from "@tanstack/react-router"
import { useCallback, useState } from "react"
import { AttackingView } from "@/app/labs/shared/attacking-view"
import { type FairElectionsDraft, markLabCompleted } from "@/app/lib/progress"
import { ScenePlayer } from "@/components/stage/scene-player"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { recognize } from "@/engine/recognition"
import {
    arsenal,
    createInvention,
    cruxFor,
    type ElectionInvention,
    families,
    firstEra,
    open
} from "@/labs/fair-elections"
import { chosenRule, startInvent } from "./invent"
import { type Found, JudgedScreen, type Outcome } from "./judged"
import { ElectionLife } from "./life"
import { readDraft } from "./read-draft"
import { RevealingView } from "./revealing"
import { resume } from "./saved-draft"
import { recordRuleInToolkit } from "./toolkit-entry"
import { useSavedDraft } from "./use-saved-draft"
import { ElectionWorkbench } from "./workbench"

type State = FlowState<Outcome, Found>

export function FairElectionsLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [invent, setInvent] = useState(startInvent)
    const [lastInvention, setLastInvention] = useState<ElectionInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)

    const onResume = useCallback((draft: FairElectionsDraft) => {
        const invent = readDraft(draft)?.invent ?? startInvent
        const resumed = resume(draft, invent)
        setInvent(invent)
        setLastInvention(resumed.invention)
        setRevealPlayed(draft.revealPlayed ?? false)
        setState(resumed.state)
    }, [])
    useSavedDraft(state, invent, revealPlayed, onResume)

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

            if (advanceEvent) dispatch(advanceEvent)
            else dispatch({ type: "submit" })
            if (outcome.kind === "survived") {
                dispatch({ type: "judge", outcome, found })
            }
        },
        [invent, dispatch]
    )

    const era = "era" in state ? state.era : firstEra

    // The toolkit keeps what history called the rule, so it is written only at the reveal.
    const reveal = () => {
        if (state.stage === "judged" && lastInvention) {
            recordRuleInToolkit({
                invention: lastInvention,
                outcome: state.outcome,
                found: state.found,
                era: state.era
            })
        }
        dispatch({ type: "reveal" })
    }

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
            return (
                <AttackingView
                    outcome={pending?.outcome}
                    cruxFor={cruxFor}
                    onClose={() => pending && dispatch({ type: "judge", ...pending })}
                />
            )
        case "judged":
            if (!lastInvention) return null
            return (
                <JudgedScreen
                    invention={lastInvention}
                    outcome={state.outcome}
                    found={state.found}
                    era={String(era)}
                    onRepair={() => dispatch({ type: "repair" })}
                    onReveal={reveal}
                    onNext={(year) => runAttack(year, { type: "advanceEra", era: year })}
                />
            )
        case "revealing":
            if (!lastInvention) return null
            return (
                <RevealingView
                    invention={lastInvention}
                    found={state.found}
                    played={revealPlayed}
                    onPlayed={() => setRevealPlayed(true)}
                    onReplay={() => setRevealPlayed(false)}
                    onApply={() => dispatch({ type: "apply" })}
                />
            )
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
