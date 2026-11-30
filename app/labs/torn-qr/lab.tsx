import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useState } from "react"
import {
    loadProgress,
    markLabCompleted,
    recordToolkitEntry,
    saveTornQrDraft
} from "@/app/lib/progress"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { recognize } from "@/engine/recognition"
import {
    arsenal,
    createInvention,
    cruxFor,
    families,
    firstEra,
    open,
    type QrFamilyId,
    type QrInvention,
    type QrRule,
    revealFor
} from "@/labs/torn-qr"
import { QrInvent } from "./invent"
import { blankDraft, yourRows } from "./invent-state"
import { Broken, type Found, type Outcome, predecessorOf, Survived, Yours } from "./judged"
import { QrLife } from "./life"
import { resume } from "./saved-draft"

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
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const saved = loadProgress().tornQr
        if (saved) {
            const resumed = resume(saved)
            setDraft(saved.invent)
            setRevealPlayed(saved.revealPlayed ?? false)
            setInvention(resumed.invention)
            setState(resumed.state)
        }
        setReady(true)
    }, [])

    // Nothing is written until the saved draft has been read, so loading can't replace it.
    useEffect(() => {
        if (!ready || state.stage === "finished") return
        const attacking = state.stage === "attacking"
        saveTornQrDraft({
            stage: attacking ? "inventing" : state.stage,
            era: "era" in state ? state.era : firstEra,
            attempts: "attempts" in state ? state.attempts : 0,
            invent: draft,
            // A verdict still on its way hasn't been seen.
            sent: attacking ? undefined : invention?.rule,
            revealPlayed
        })
    }, [ready, state, draft, invention, revealPlayed])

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

        recordToolkitEntry({
            id: `torn-qr:${found.kind === "recognized" ? found.family.id : "custom"}`,
            labId: "torn-qr",
            labTitle: "Torn QR Codes",
            summary: [
                ...yourRows(draft),
                `Sends ${made.invention.codewordLength} bits for every 4`
            ].join(" · "),
            predecessor:
                found.kind === "recognized"
                    ? `${found.family.name} (${found.family.year})`
                    : "Your own rule",
            status:
                outcome.kind === "broken"
                    ? `Broken by ${outcome.technique.name.toLowerCase()} (${outcome.technique.when ?? outcome.technique.year})`
                    : `Held in ${era}`
        })

        dispatch(event)
        if (outcome.kind === "survived") dispatch({ type: "judge", outcome, found })
    }

    const era = "era" in state ? state.era : firstEra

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
            if (pending?.outcome.kind !== "broken") return null
            return (
                <ScenePlayer
                    timeline={cruxFor(pending.outcome.evidence)}
                    onClose={() => dispatch({ type: "judge", ...pending })}
                />
            )
        case "judged": {
            const { outcome, found } = state
            if (!invention) return null
            return outcome.kind === "broken" ? (
                <Broken
                    outcome={outcome}
                    invention={invention}
                    era={era}
                    onRepair={() => dispatch({ type: "repair" })}
                    onReveal={() => dispatch({ type: "reveal" })}
                />
            ) : (
                <Survived
                    outcome={outcome}
                    found={found}
                    invention={invention}
                    lines={lines}
                    era={era}
                    onNext={(year) =>
                        attack(invention.rule, year, { type: "advanceEra", era: year })
                    }
                    onReveal={() => dispatch({ type: "reveal" })}
                />
            )
        }
        case "revealing":
            if (state.found.kind === "recognized" && !revealPlayed) {
                return (
                    <ScenePlayer
                        timeline={revealFor(state.found.family.id as QrFamilyId, lines)}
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
                        predecessor={predecessorOf(state.found)}
                        yours={<Yours lines={lines} />}
                        theirs={
                            invention ? (
                                <p className="text-ink-soft text-[length:var(--text-mono-data)]">
                                    Same shape as yours: {invention.codewordLength} bits sent for
                                    every 4.
                                </p>
                            ) : undefined
                        }
                    />
                </Screen>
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
