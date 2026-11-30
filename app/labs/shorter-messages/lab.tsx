import { useNavigate } from "@tanstack/react-router"
import { useCallback, useState } from "react"
import { AttackingView } from "@/app/labs/shared/attacking-view"
import { markLabCompleted, type ShorterMessagesDraft } from "@/app/lib/progress"
import { ScenePlayer } from "@/components/stage/scene-player"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import {
    type CodeTable,
    type CompressionInvention,
    cruxFor,
    firstEra,
    open
} from "@/labs/shorter-messages"
import {
    type CompressionFound,
    type CompressionOutcome,
    judge,
    knowsAt
} from "@/labs/shorter-messages/verdict"
import { BrokenView } from "./broken-view"
import { CompressionLife } from "./life"
import { resumeDraft } from "./resume"
import { RevealingView } from "./revealing"
import { SurvivedView } from "./survived-view"
import { recordCodeInToolkit } from "./toolkit-entry"
import { useSavedDraft } from "./use-saved-draft"
import { CompressionWorkbench } from "./workbench"

type Outcome = CompressionOutcome
type Found = CompressionFound
type State = FlowState<Outcome, Found>

export function ShorterMessagesLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [table, setTable] = useState<CodeTable>(() => ({}))
    const [lastInvention, setLastInvention] = useState<CompressionInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)

    const onResume = useCallback((draft: ShorterMessagesDraft) => {
        const resumed = resumeDraft(draft)
        setTable(draft.table)
        setRevealPlayed(draft.revealPlayed ?? false)
        setLastInvention(resumed.invention)
        setPending(resumed.pending)
        setState(resumed.state)
    }, [])
    useSavedDraft(state, table, revealPlayed, onResume)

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
            return (
                <AttackingView
                    outcome={pending?.outcome}
                    cruxFor={cruxFor}
                    onClose={() => pending && dispatch({ type: "judge", ...pending })}
                />
            )
        case "judged": {
            const { outcome, found } = state
            if (outcome.kind === "broken") {
                return (
                    <BrokenView
                        era={era}
                        table={table}
                        outcome={outcome}
                        onRepair={() => dispatch({ type: "repair" })}
                        onReveal={() => reveal(outcome, found)}
                    />
                )
            }
            if (!lastInvention) return null
            return (
                <SurvivedView
                    era={era}
                    table={table}
                    invention={lastInvention}
                    outcome={outcome}
                    found={found}
                    onNext={(year) => runAttack(year, { type: "advanceEra", era: year })}
                    onReveal={() => reveal(outcome, found)}
                />
            )
        }
        case "revealing":
            return (
                <RevealingView
                    found={state.found}
                    table={table}
                    played={revealPlayed}
                    onPlayed={() => setRevealPlayed(true)}
                    onReplay={() => setRevealPlayed(false)}
                    onApply={() => dispatch({ type: "apply" })}
                />
            )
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
