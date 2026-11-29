import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { FlowEvent, FlowState } from "@/engine/flow"
import { AttackShow } from "./attack-show"
import { type Found, type Judgement, type Outcome, yearText } from "./judge"
import { Predecessor, WhatBroke } from "./result"

/**
 * After an attack. A break holds still on the evidence and offers a repair. A
 * cipher that held meets its predecessor, then faces the next era's attack.
 */
export function Judged({
    text,
    state,
    yours,
    instructions,
    judged,
    knows,
    dispatch
}: {
    text: string
    state: Extract<FlowState<Outcome, Found>, { stage: "judged" }>
    yours: readonly string[]
    instructions: readonly string[]
    judged: Extract<Judgement, { kind: "judged" }> | undefined
    knows: string
    dispatch: (event: FlowEvent<Outcome, Found>) => void
}) {
    const { outcome, found, era } = state
    const show = judged ? (
        <AttackShow
            settled
            text={text}
            ciphertext={judged.ciphertext}
            outcome={outcome}
            era={yearText(era)}
            knows={knows}
        />
    ) : null

    if (outcome.kind === "broken") {
        return (
            <Screen
                top={<LabTopBar title="Telegram" detail={yearText(era)} />}
                dock={
                    <div className="flex flex-col gap-2">
                        <Button width="full" onClick={() => dispatch({ type: "repair" })}>
                            Repair it
                        </Button>
                        <Button
                            tone="bare"
                            width="full"
                            onClick={() => dispatch({ type: "reveal" })}
                        >
                            Who invented this?
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col gap-5">
                    {show}
                    <WhatBroke outcome={outcome} instructions={instructions} />
                </div>
            </Screen>
        )
    }

    const next = outcome.nextThreat
    return (
        <Screen
            top={<LabTopBar title="Telegram" detail={yearText(era)} />}
            dock={
                <div className="flex flex-col gap-2">
                    {next ? (
                        <Button
                            width="full"
                            onClick={() => dispatch({ type: "advanceEra", era: next.year })}
                        >
                            Send it to {next.when}
                        </Button>
                    ) : null}
                    <Button
                        tone={next ? "bare" : "primary"}
                        width="full"
                        onClick={() => dispatch({ type: "reveal" })}
                    >
                        {next ? "Stop here" : "Where it runs today"}
                    </Button>
                    {!next ||
                    (found.kind === "recognized" && found.family.id === "one-time-pad") ? (
                        <Button
                            tone="bare"
                            width="full"
                            onClick={() => dispatch({ type: "repair" })}
                        >
                            Send another message
                        </Button>
                    ) : null}
                </div>
            }
        >
            <p className="font-mono text-pass text-xs uppercase tracking-wider">
                ✓ It held in {yearText(era)}
            </p>
            <div className="mt-4">
                <Predecessor found={found} yours={yours} />
            </div>
            {next?.id === "captured-instructions" ? (
                <p className="mt-6 text-[15px] text-ink-soft leading-snug">
                    In {next.when}, {next.by} writes that your instructions should stay safe even if
                    the enemy gets them. From then on, I have a copy.
                </p>
            ) : next ? (
                <p className="mt-6 text-[15px] text-ink-soft leading-snug">
                    In {next.when}, {next.by} publishes a new attack: {next.name.toLowerCase()}.
                </p>
            ) : found.kind === "recognized" && found.family.id === "one-time-pad" ? (
                <p className="mt-6 text-[15px] text-ink-soft leading-snug">
                    Nobody can read this, in any era: a random key as long as the message, used
                    once, leaves nothing to count and nothing that repeats.
                </p>
            ) : (
                <p className="mt-6 text-[15px] text-ink-soft leading-snug">
                    Nothing known by this year can read it.
                </p>
            )}
        </Screen>
    )
}
