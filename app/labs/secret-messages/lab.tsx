import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useRef, useState } from "react"
import {
    loadProgress,
    markLabCompleted,
    recordToolkitEntry,
    saveTelegramDraft
} from "@/app/lib/progress"
import { AdversaryLine } from "@/components/stage/adversary"
import { ScenePlayer } from "@/components/stage/scene-player"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { arsenal, createMessage, firstEra, telegram } from "@/labs/secret-messages"
import { cruxFor } from "@/labs/secret-messages/crux"
import { modernTls } from "@/labs/secret-messages/history"
import { open } from "@/labs/secret-messages/open"
import { type FamilyId, revealFor } from "@/labs/secret-messages/reveal"
import { judgeOffThread } from "./attack-client"
import { AttackShow } from "./attack-show"
import { type DraftStep, toCipherStep } from "./draft"
import { type Found, type Judgement, type Outcome, yearText } from "./judge"
import { Judged } from "./judged"
import { loadUsedPads, padsUsedBefore, recordUsedPads, refreshUsedPadSteps } from "./pad-history"
import { describeSteps, Predecessor } from "./result"
import { Workbench } from "./workbench"

type State = FlowState<Outcome, Found>
const knowsAt = (era: number) => {
    const names = arsenal.knownAt(era).map((technique) => technique.name.toLowerCase())
    if (names.length <= 1) return names.join("")
    if (names.length === 2) return `${names[0]} and ${names[1]}`
    return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`
}

function letterCountOf(text: string): number {
    const parsed = createMessage(text)
    return parsed.kind === "valid" ? parsed.message.letters.length : telegram.letters.length
}

/** Secret Messages, start to finish, driven by the engine's lab state machine. */
export function SecretMessagesLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [steps, setSteps] = useState<readonly DraftStep[]>([])
    const [messageText, setMessageText] = useState(telegram.text)
    const [judged, setJudged] = useState<Extract<Judgement, { kind: "judged" }>>()
    const [usedPads, setUsedPads] = useState<readonly string[]>([])
    const usedPadsRef = useRef(usedPads)
    usedPadsRef.current = usedPads
    const [revealPlayed, setRevealPlayed] = useState(false)
    const hydrated = useRef(false)

    // Hydrate after mount so SSR and first client render match without hydration errors.
    useEffect(() => {
        setUsedPads(loadUsedPads())
        const saved = loadProgress().telegram
        if (saved) {
            setSteps(saved.steps)
            if (saved.messageText) setMessageText(saved.messageText)
            if (saved.judged) setJudged(saved.judged)
            if (saved.revealPlayed !== undefined) setRevealPlayed(saved.revealPlayed)
            if (saved.stage === "judged" && saved.judged) {
                setState({
                    stage: "judged",
                    era: saved.era,
                    attempts: saved.attempts,
                    outcome: saved.judged.outcome,
                    found: saved.judged.found
                })
            } else if (saved.stage === "revealing" && saved.judged) {
                setState({
                    stage: "revealing",
                    era: saved.era,
                    attempts: saved.attempts,
                    outcome: saved.judged.outcome,
                    found: saved.judged.found
                })
            } else if (saved.stage === "applying") {
                setState({ stage: "applying", attempts: saved.attempts })
            } else {
                setState({ stage: "inventing", era: saved.era, attempts: saved.attempts })
            }
        }
        hydrated.current = true
    }, [])

    useEffect(() => {
        if (!hydrated.current) return
        if (state.stage === "finished") {
            markLabCompleted("telegram")
            return
        }
        if (
            state.stage === "inventing" ||
            state.stage === "judged" ||
            state.stage === "revealing" ||
            state.stage === "applying"
        ) {
            saveTelegramDraft({
                stage: state.stage,
                era: "era" in state ? state.era : firstEra,
                attempts: state.attempts,
                steps,
                messageText,
                judged,
                revealPlayed
            })
        }
    }, [state, steps, messageText, judged, revealPlayed])

    const dispatch = useCallback(
        (event: FlowEvent<Outcome, Found>) => {
            if (event.type === "repair") {
                setSteps((current) =>
                    refreshUsedPadSteps(current, usedPadsRef.current, letterCountOf(messageText))
                )
            }
            if (event.type === "reveal") {
                setRevealPlayed(false)
            }
            setState((current) => {
                const next = transition(current, event)
                // A refused transition is a bug in this screen, never something to ignore silently.
                if (!next.ok) throw new Error(next.reason)
                return next.state
            })
        },
        [messageText]
    )

    // Each time the flow enters an attack, judge the cipher in the current era.
    const attackEra = state.stage === "attacking" ? state.era : undefined
    const attempts = state.stage === "attacking" ? state.attempts : undefined
    // Sending on to a later era keeps the attempt count; a new message raises it.
    const judgedAttempts = useRef<number>(undefined)
    useEffect(() => {
        if (attackEra === undefined) return
        const sameMessage = attempts === judgedAttempts.current
        let live = true
        setJudged(undefined)
        void judgeOffThread({
            text: messageText,
            steps: steps.map(toCipherStep),
            era: attackEra,
            seed: 0,
            usedPadKeys: padsUsedBefore(usedPadsRef.current, steps, sameMessage)
        }).then((result) => {
            if (!live) return
            if (result.kind === "invalid") throw new Error(result.reason)
            judgedAttempts.current = attempts
            setJudged(result)
            recordToolkitEntry({
                id: `telegram:${result.found.kind === "recognized" ? result.found.family.id : "custom"}`,
                labId: "telegram",
                labTitle: "Secret Messages",
                summary: describeSteps(steps).join(" · "),
                predecessor:
                    result.found.kind === "recognized"
                        ? `${result.found.family.name} (${result.found.family.when})`
                        : "Custom cipher",
                status:
                    result.outcome.kind === "broken"
                        ? `Broken by ${result.outcome.technique.name.toLowerCase()} (${yearText(attackEra)})`
                        : `Held in ${yearText(attackEra)}`
            })
            if (result.usedPadKeys.length > 0) {
                setUsedPads((current) => recordUsedPads(current, result.usedPadKeys))
            }
        })
        return () => {
            live = false
        }
    }, [attackEra, attempts, messageText, steps])

    const era = "era" in state ? state.era : firstEra
    const eraText = yearText(era)
    const finishAttack = useCallback(() => {
        if (judged) dispatch({ type: "judge", outcome: judged.outcome, found: judged.found })
    }, [judged, dispatch])

    const startNextMessage = useCallback(() => {
        setSteps((current) =>
            refreshUsedPadSteps(current, usedPadsRef.current, letterCountOf(messageText))
        )
        setJudged(undefined)
        setState({ stage: "inventing", era: firstEra, attempts: 0 })
    }, [messageText])

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <Workbench
                    defaultMessage={telegram}
                    messageText={messageText}
                    steps={steps}
                    era={eraText}
                    knows={knowsAt(era)}
                    usedPadKeys={usedPads}
                    onMessageTextChange={setMessageText}
                    onChange={setSteps}
                    onSend={() => dispatch({ type: "submit" })}
                />
            )
        case "attacking":
            if (judged && judged.outcome.kind === "broken") {
                return (
                    <ScenePlayer
                        timeline={cruxFor(judged.ciphertext, judged.outcome.evidence)}
                        onClose={finishAttack}
                    />
                )
            }
            return (
                <Screen top={<LabTopBar title="Telegram cipher" detail={eraText} />}>
                    {judged ? (
                        <AttackShow
                            key={era}
                            text={messageText}
                            ciphertext={judged.ciphertext}
                            outcome={judged.outcome}
                            era={eraText}
                            knows={knowsAt(era)}
                            onDone={finishAttack}
                        />
                    ) : (
                        <AdversaryLine
                            era={eraText}
                            knows={knowsAt(era)}
                            line="Counting your letters."
                        />
                    )}
                </Screen>
            )
        case "judged":
            return (
                <Judged
                    text={messageText}
                    state={state}
                    steps={steps}
                    judged={judged}
                    knows={knowsAt(era)}
                    dispatch={dispatch}
                />
            )
        case "revealing":
            if (state.found.kind === "recognized" && !revealPlayed) {
                return (
                    <ScenePlayer
                        timeline={revealFor(
                            state.found.family.id as FamilyId,
                            describeSteps(steps)
                        )}
                        onClose={() => setRevealPlayed(true)}
                    />
                )
            }
            return (
                <Screen
                    top={<LabTopBar title="Telegram cipher" detail={eraText} />}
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
                    <div className="mt-6">
                        <Predecessor found={state.found} steps={steps} />
                    </div>
                </Screen>
            )
        case "applying":
            return (
                <Screen
                    top={<LabTopBar title="Telegram cipher" detail={eraText} />}
                    dock={
                        <div className="flex flex-col gap-2">
                            <Button width="full" onClick={() => dispatch({ type: "finish" })}>
                                Done
                            </Button>
                            <Button tone="bare" width="full" onClick={startNextMessage}>
                                Send another message
                            </Button>
                        </div>
                    }
                >
                    <Kicker>Where it runs today</Kicker>
                    <h2 className="mt-3 font-semibold text-[26px] leading-tight tracking-tight">
                        Every web address that starts with https
                    </h2>
                    <p className="mt-3 text-[17px] text-ink-soft leading-snug">
                        Those pages reach you scrambled. Today&apos;s ciphers leave no letter counts
                        or repeats to find, the clues that broke ciphers here.
                    </p>
                    <p className="mt-3 text-[17px] text-ink-soft leading-snug">
                        They still have the pad&apos;s catch: you and the website need the same
                        secret key, and you&apos;ve never met. In 1976, Whitfield Diffie and Martin
                        Hellman showed how two strangers can agree on one while anyone listens.
                    </p>
                    <p className="mt-3 text-[17px] leading-snug">
                        Try it: open any website and tap the address bar. If it starts with https,
                        that page came to you scrambled.
                    </p>
                    <p className="mt-4 font-mono text-ink-soft text-xs">
                        Sources: {modernTls.tls13.label} · {modernTls.aes.label} ·{" "}
                        {modernTls.keyExchange.label}
                    </p>
                </Screen>
            )
        case "finished":
            return <Leave onLeave={() => void navigate({ to: "/" })} />
    }
}

/** Navigation is a side effect, so it runs after render rather than during it. */
function Leave({ onLeave }: { onLeave: () => void }) {
    useEffect(onLeave, [])
    return null
}
