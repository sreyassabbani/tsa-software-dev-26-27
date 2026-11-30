import { useNavigate } from "@tanstack/react-router"
import { useCallback, useState } from "react"
import { AttackingView } from "@/app/labs/shared/attacking-view"
import { markLabCompleted } from "@/app/lib/progress"
import { ScenePlayer } from "@/components/stage/scene-player"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { recognize } from "@/engine/recognition"
import {
    arsenal,
    createInvention,
    cruxFor,
    families,
    firstEra,
    type MatchInvention,
    type MatchRule,
    open
} from "@/labs/school-match"
import { type Found, type Outcome, SchoolJudged } from "./judged"
import { SchoolLife, SchoolRevealing } from "./revealing"
import { SchoolWorkbench } from "./workbench"

type State = FlowState<Outcome, Found>

export function SchoolMatchLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [proposer, setProposer] = useState<MatchRule["proposer"] | "">("")
    const [seats, setSeats] = useState<MatchRule["seats"] | "">("")
    const [invention, setInvention] = useState<MatchInvention>()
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

    const runAttack = (rule: MatchRule, era: number, advanceEvent?: FlowEvent<Outcome, Found>) => {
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
                <SchoolWorkbench
                    proposer={proposer}
                    seats={seats}
                    era={String(era)}
                    onChange={(next) => {
                        setProposer(next.proposer)
                        setSeats(next.seats)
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
                <SchoolJudged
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
                <SchoolRevealing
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
                <SchoolLife
                    onDone={() => {
                        markLabCompleted("school-match")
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
