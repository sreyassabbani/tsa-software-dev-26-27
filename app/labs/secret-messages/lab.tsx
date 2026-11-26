import { useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useState } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { ScenePlayer } from "@/components/stage/scene-player"
import { Kicker, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { arsenal, firstEra, telegram } from "@/labs/secret-messages"
import { open } from "@/labs/secret-messages/open"
import { judgeOffThread } from "./attack-client"
import { AttackShow } from "./attack-show"
import { type DraftStep, toCipherStep } from "./draft"
import { type Found, type Judgement, type Outcome, yearText } from "./judge"
import { Judged } from "./judged"
import { Predecessor } from "./result"
import { Workbench } from "./workbench"

type State = FlowState<Outcome, Found>
const knowsAt = (era: number) =>
    arsenal
        .knownAt(era)
        .map((technique) => technique.name.toLowerCase())
        .join(" and ")

/** Secret Messages, start to finish, driven by the engine's lab state machine. */
export function SecretMessagesLab() {
    const navigate = useNavigate()
    const [state, setState] = useState<State>(() => startFlow(firstEra))
    const [steps, setSteps] = useState<readonly DraftStep[]>([])
    const [judged, setJudged] = useState<Extract<Judgement, { kind: "judged" }>>()

    const dispatch = useCallback((event: FlowEvent<Outcome, Found>) => {
        setState((current) => {
            const next = transition(current, event)
            // A refused transition is a bug in this screen, never something to ignore silently.
            if (!next.ok) throw new Error(next.reason)
            return next.state
        })
    }, [])

    // Each time the flow enters an attack, judge the cipher in the current era.
    const attackEra = state.stage === "attacking" ? state.era : undefined
    useEffect(() => {
        if (attackEra === undefined) return
        let live = true
        setJudged(undefined)
        void judgeOffThread({
            text: telegram.text,
            steps: steps.map(toCipherStep),
            era: attackEra,
            seed: 0
        }).then((result) => {
            if (!live) return
            if (result.kind === "invalid") throw new Error(result.reason)
            setJudged(result)
        })
        return () => {
            live = false
        }
    }, [attackEra, steps])

    const era = "era" in state ? state.era : firstEra
    const eraText = yearText(era)
    const finishAttack = useCallback(() => {
        if (judged) dispatch({ type: "judge", outcome: judged.outcome, found: judged.found })
    }, [judged, dispatch])

    switch (state.stage) {
        case "opening":
            return <ScenePlayer timeline={open} onClose={() => dispatch({ type: "begin" })} />
        case "inventing":
            return (
                <Workbench
                    message={telegram}
                    steps={steps}
                    era={eraText}
                    knows={knowsAt(era)}
                    onChange={setSteps}
                    onSend={() => dispatch({ type: "submit" })}
                />
            )
        case "attacking":
            return (
                <Screen>
                    {judged ? (
                        <AttackShow
                            key={era}
                            text={telegram.text}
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
                    state={state}
                    steps={steps}
                    judged={judged}
                    knows={knowsAt(era)}
                    dispatch={dispatch}
                />
            )
        case "revealing":
            return (
                <Screen
                    dock={
                        <Button width="full" onClick={() => dispatch({ type: "apply" })}>
                            Where it runs today
                        </Button>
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
                    dock={
                        <Button width="full" onClick={() => dispatch({ type: "finish" })}>
                            Done
                        </Button>
                    }
                >
                    <Kicker>Where it runs today</Kicker>
                    <h2 className="mt-3 font-semibold text-[26px] leading-tight tracking-tight">
                        The lock icon in your browser
                    </h2>
                    <p className="mt-3 text-[17px] text-ink-soft leading-snug">
                        It means the page is encrypted with a modern cipher, built so that counting
                        letters and finding repeats tell an attacker nothing. The one-time pad's
                        catch is still the hard part: both sides need the same key. How do you agree
                        on one while everyone is listening?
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
