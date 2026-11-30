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
    open,
    type QrInvention,
    type QrRule
} from "@/labs/torn-qr"
import { QrInvent } from "./invent"
import { blankDraft, yourRows } from "./invent-state"
import type { Found, Outcome } from "./judged"
import { JudgedView } from "./judged-view"
import { QrLife } from "./life"
import { RevealingView } from "./revealing"
import type { Resumed, TornQrDraft } from "./saved-draft"
import { recordCodeInToolkit } from "./toolkit-entry"
import { useSavedDraft } from "./use-saved-draft"

type State = FlowState<Outcome, Found>

const knowsAt = (era: number) =>
    arsenal
        .knownAt(era)
        .map((t) => t.name.toLowerCase())
        .join(" and ")

export function TornQrLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [draft, setDraft] = useState(blankDraft)
    const [invention, setInvention] = useState<QrInvention>()
    const [pending, setPending] = useState<{ outcome: Outcome; found: Found }>()
    const [revealPlayed, setRevealPlayed] = useState(false)

    const onResume = useCallback((saved: TornQrDraft, resumed: Resumed) => {
        setDraft(saved.invent)
        setRevealPlayed(saved.revealPlayed ?? false)
        setInvention(resumed.invention)
        setState(resumed.state)
    }, [])
    useSavedDraft({ state, draft, invention, revealPlayed }, onResume)

    const dispatch = useCallback((event: FlowEvent<Outcome, Found>) => {
        if (event.type === "reveal") setRevealPlayed(false)
        setState((current) => {
            const next = transition(current, event)
            if (!next.ok) throw new Error(next.reason)
            return next.state
        })
    }, [])

    const lines = [
        ...yourRows(draft),
        ...(invention ? [`Sends ${invention.codewordLength} bits for every 4`] : [])
    ]

    const attack = (rule: QrRule, era: number, event: FlowEvent<Outcome, Found>) => {
        const made = createInvention(rule)
        if (made.kind !== "valid") return
        const outcome = arsenal.attack(made.invention, era)
        const found = recognize(made.invention, families)
        setInvention(made.invention)
        setPending({ outcome, found })

        dispatch(event)
        if (outcome.kind === "survived") dispatch({ type: "judge", outcome, found })
    }

    const era = "era" in state ? state.era : firstEra

    // The toolkit names the historical code, so it is written only once the learner asks.
    const reveal = (outcome: Outcome, found: Found) => {
        if (invention)
            recordCodeInToolkit({ lines: yourRows(draft), invention, outcome, found, era })
        dispatch({ type: "reveal" })
    }

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <QrInvent
                    draft={draft}
                    lastSent={invention?.rule}
                    era={String(era)}
                    knows={knowsAt(era)}
                    onChange={setDraft}
                    onSend={(rule) => attack(rule, era, { type: "submit" })}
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
                <JudgedView
                    outcome={state.outcome}
                    found={state.found}
                    invention={invention}
                    lines={lines}
                    era={era}
                    onRepair={() => dispatch({ type: "repair" })}
                    onNext={(year) =>
                        attack(invention.rule, year, { type: "advanceEra", era: year })
                    }
                    onReveal={() => reveal(state.outcome, state.found)}
                />
            )
        case "revealing":
            return (
                <RevealingView
                    found={state.found}
                    lines={lines}
                    invention={invention}
                    played={revealPlayed}
                    onPlayed={() => setRevealPlayed(true)}
                    onReplay={() => setRevealPlayed(false)}
                    onApply={() => dispatch({ type: "apply" })}
                />
            )
        case "applying":
            if (!invention) return null
            return (
                <QrLife
                    invention={invention}
                    onDone={() => {
                        markLabCompleted("torn-qr")
                        dispatch({ type: "finish" })
                        void navigate({ to: "/" })
                    }}
                    onRetry={() => {
                        setInvention(undefined)
                        setState({ stage: "inventing", era: firstEra, attempts: 0 })
                    }}
                />
            )
        case "finished":
            return null
    }
}
