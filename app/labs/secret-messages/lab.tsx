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
import { arsenal, createMessage, describeRule, firstEra, telegram } from "@/labs/secret-messages"
import { cruxFor } from "@/labs/secret-messages/crux"
import { modernTls } from "@/labs/secret-messages/history"
import { open } from "@/labs/secret-messages/open"
import { type FamilyId, revealFor } from "@/labs/secret-messages/reveal"
import { judgeOffThread } from "./attack-client"
import { AttackShow } from "./attack-show"
import { blankDraft, chosenRule, type InventDraft, type Sent, yourRows } from "./invent-state"
import { type Found, type Judgement, type Outcome, yearText } from "./judge"
import { Judged } from "./judged"
import {
    freshPad,
    loadUsedPads,
    nextUnusedPad,
    padsUsedBefore,
    recordUsedPads
} from "./pad-history"
import { Predecessor } from "./result"
import { refreshRule } from "./rule-edit"
import { restoreInvent, restoreSent } from "./saved-draft"
import { Workbench } from "./workbench"

type State = FlowState<Outcome, Found>
/**
 * The adversary's oldest trick by name, and how many more it has. Naming them all
 * on the blank page would suggest ways to scramble.
 */
const knowsAt = (era: number) => {
    const [first, ...rest] = arsenal.knownAt(era).map(({ name }) => name.toLowerCase())
    if (!first || rest.length === 0) return first ?? ""
    return `${first} and ${rest.length} more ${rest.length === 1 ? "trick" : "tricks"}`
}

function letterCountOf(text: string): number {
    const parsed = createMessage(text)
    return parsed.kind === "valid" ? parsed.message.letters.length : telegram.letters.length
}

/** The draft with random letters long enough for this message and never sent before. */
function readyToSend(draft: InventDraft, text: string, used: readonly string[]): InventDraft {
    const { shown } = draft
    if (shown.kind !== "chosen") return draft
    const rule = refreshRule(shown.rule, {
        letters: letterCountOf(text),
        used,
        newLetters: (length, sent) =>
            sent.length > 0 ? nextUnusedPad(length, sent) : freshPad(length)
    })
    return rule === shown.rule ? draft : { ...draft, shown: { ...shown, rule } }
}

/** Secret Messages, start to finish, driven by the engine's lab state machine. */
export function SecretMessagesLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [draft, setDraft] = useState<InventDraft>(blankDraft)
    const [last, setLast] = useState<Sent>()
    const [messageText, setMessageText] = useState(telegram.text)
    const [judged, setJudged] = useState<Extract<Judgement, { kind: "judged" }>>()
    const [usedPads, setUsedPads] = useState<readonly string[]>([])
    const usedPadsRef = useRef(usedPads)
    usedPadsRef.current = usedPads
    const [revealPlayed, setRevealPlayed] = useState(false)
    // Nothing is saved until the stored draft has been read, so it is never overwritten.
    const [ready, setReady] = useState(false)

    // Hydrate after mount so SSR and first client render match without hydration errors.
    useEffect(() => {
        setUsedPads(loadUsedPads())
        const saved = loadProgress().telegram
        if (saved) {
            const letters = letterCountOf(saved.messageText ?? telegram.text)
            const restored = restoreInvent(saved, letters)
            // Results are only worth showing beside the rule that earned them.
            const judged = chosenRule(restored) ? saved.judged : undefined
            setDraft(restored)
            setLast(restoreSent(saved.last, letters))
            if (saved.messageText) setMessageText(saved.messageText)
            if (judged) setJudged(judged)
            if (saved.revealPlayed !== undefined) setRevealPlayed(saved.revealPlayed)
            if (saved.stage === "judged" && judged) {
                setState({
                    stage: "judged",
                    era: saved.era,
                    attempts: saved.attempts,
                    outcome: judged.outcome,
                    found: judged.found
                })
            } else if (saved.stage === "revealing" && judged) {
                setState({
                    stage: "revealing",
                    era: saved.era,
                    attempts: saved.attempts,
                    outcome: judged.outcome,
                    found: judged.found
                })
            } else if (saved.stage === "applying") {
                setState({ stage: "applying", attempts: saved.attempts })
            } else {
                setState({ stage: "inventing", era: saved.era, attempts: saved.attempts })
            }
        }
        setReady(true)
    }, [])

    useEffect(() => {
        if (!ready) return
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
                invent: draft,
                last,
                messageText,
                judged,
                revealPlayed
            })
        }
    }, [ready, state, draft, last, messageText, judged, revealPlayed])

    const dispatch = useCallback(
        (event: FlowEvent<Outcome, Found>) => {
            if (event.type === "repair") {
                setDraft((current) => readyToSend(current, messageText, usedPadsRef.current))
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
    const rule = chosenRule(draft)
    const yours = yourRows(draft)
    const yoursRef = useRef(yours)
    yoursRef.current = yours
    useEffect(() => {
        if (attackEra === undefined || !rule) return
        const sameMessage = attempts === judgedAttempts.current
        let live = true
        setJudged(undefined)
        void judgeOffThread({
            text: messageText,
            rule,
            era: attackEra,
            seed: 0,
            usedPadKeys: padsUsedBefore(usedPadsRef.current, rule, sameMessage)
        }).then((result) => {
            if (!live) return
            if (result.kind === "invalid") throw new Error(result.reason)
            judgedAttempts.current = attempts
            setJudged(result)
            if (result.outcome.kind === "broken") {
                setLast({ rule, messageText, attack: result.outcome.technique.name })
            }
            recordToolkitEntry({
                id: `telegram:${result.found.kind === "recognized" ? result.found.family.id : "custom"}`,
                labId: "telegram",
                labTitle: "Secret Messages",
                summary: yoursRef.current.join(" · "),
                predecessor:
                    result.found.kind === "recognized"
                        ? `${result.found.family.name} (${result.found.family.when})`
                        : "Your own way",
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
    }, [attackEra, attempts, messageText, rule])

    const era = "era" in state ? state.era : firstEra
    const eraText = yearText(era)
    const finishAttack = useCallback(() => {
        if (judged) dispatch({ type: "judge", outcome: judged.outcome, found: judged.found })
    }, [judged, dispatch])

    const startNextMessage = useCallback(() => {
        setDraft((current) => readyToSend(current, messageText, usedPadsRef.current))
        setLast(undefined)
        setJudged(undefined)
        setState({ stage: "inventing", era: firstEra, attempts: 0 })
    }, [messageText])

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <Workbench
                    messageText={messageText}
                    draft={draft}
                    era={eraText}
                    knows={knowsAt(era)}
                    usedPadKeys={usedPads}
                    last={last}
                    onMessageTextChange={(text) => {
                        setMessageText(text)
                        setDraft((current) => readyToSend(current, text, usedPads))
                    }}
                    onChange={setDraft}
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
                <Screen top={<LabTopBar title="Telegram" detail={eraText} />}>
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
                    yours={yours}
                    instructions={rule ? describeRule(rule) : []}
                    judged={judged}
                    knows={knowsAt(era)}
                    dispatch={dispatch}
                />
            )
        case "revealing":
            if (state.found.kind === "recognized" && !revealPlayed) {
                return (
                    <ScenePlayer
                        timeline={revealFor(state.found.family.id as FamilyId, yours)}
                        onClose={() => setRevealPlayed(true)}
                    />
                )
            }
            return (
                <Screen
                    top={<LabTopBar title="Telegram" detail={eraText} />}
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
                        <Predecessor found={state.found} yours={yours} />
                    </div>
                </Screen>
            )
        case "applying":
            return (
                <Screen
                    top={<LabTopBar title="Telegram" detail={eraText} />}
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
                    <p className="mt-3 text-ink-soft leading-snug">
                        Those pages reach you scrambled. Today&apos;s methods leave no letter counts
                        or repeats to find, the clues that broke messages here.
                    </p>
                    <p className="mt-3 text-ink-soft leading-snug">
                        They still have the pad&apos;s catch: you and the website need the same
                        secret key, and you&apos;ve never met. In 1976, Whitfield Diffie and Martin
                        Hellman showed how two strangers can agree on one while anyone listens.
                    </p>
                    <p className="mt-3 leading-snug">
                        Try it: open any website and tap the address bar. If it starts with https,
                        that page came to you scrambled.
                    </p>
                    <p className="mt-4 font-mono text-ink-soft text-[length:var(--text-label)]">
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
