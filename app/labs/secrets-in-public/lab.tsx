import { useNavigate } from "@tanstack/react-router"
import { useCallback, useState } from "react"
import { AttackingView } from "@/app/labs/shared/attacking-view"
import { markLabCompleted } from "@/app/lib/progress"
import { ScenePlayer } from "@/components/stage/scene-player"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { recognize } from "@/engine/recognition"
import {
    arsenal,
    type ClockSize,
    createInvention,
    cruxFor,
    families,
    firstEra,
    type KeyInvention,
    type KeyRule,
    type MixingOp,
    open
} from "@/labs/secrets-in-public"
import {
    type Found,
    type Outcome,
    PublicSecretsJudged,
    PublicSecretsLife,
    PublicSecretsRevealing
} from "./judged"
import { PublicSecretsWorkbench } from "./workbench"

type State = FlowState<Outcome, Found>

export function SecretsInPublicLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [mixing, setMixing] = useState<MixingOp | "">("")
    const [clockSize, setClockSize] = useState<ClockSize | "">("")
    const [invention, setInvention] = useState<KeyInvention>()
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

    const runAttack = (rule: KeyRule, era: number, advanceEvent?: FlowEvent<Outcome, Found>) => {
        const inv = createInvention(rule)
        const outcome = arsenal.attack(inv, era)
        const found = recognize(inv, families)
        setInvention(inv)
        setPending({ outcome, found })
        if (advanceEvent) dispatch(advanceEvent)
        else dispatch({ type: "submit" })
        if (outcome.kind === "survived") dispatch({ type: "judge", outcome, found })
    }

    const era = "era" in state ? state.era : firstEra

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <PublicSecretsWorkbench
                    mixing={mixing}
                    clockSize={clockSize}
                    era={String(era)}
                    onChange={(next) => {
                        setMixing(next.mixing)
                        setClockSize(next.clockSize)
                    }}
                    onTest={(rule) => runAttack(rule, era)}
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
            if (!invention) return null
            return (
                <PublicSecretsJudged
                    invention={invention}
                    outcome={state.outcome}
                    found={state.found}
                    era={String(era)}
                    onRepair={() => dispatch({ type: "repair" })}
                    onReveal={() => dispatch({ type: "reveal" })}
                    onNext={(year) =>
                        runAttack(invention.rule, year, { type: "advanceEra", era: year })
                    }
                />
            )
        case "revealing":
            if (!invention) return null
            return (
                <PublicSecretsRevealing
                    found={state.found}
                    invention={invention}
                    played={revealPlayed}
                    onPlayed={() => setRevealPlayed(true)}
                    onReplay={() => setRevealPlayed(false)}
                    onApply={() => dispatch({ type: "apply" })}
                />
            )
        case "applying":
            return (
                <PublicSecretsLife
                    onDone={() => {
                        markLabCompleted("secrets-in-public")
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
