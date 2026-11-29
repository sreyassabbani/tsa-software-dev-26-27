/**
 * Changes the values inside one step the learner already made. It never offers
 * another kind of step, or a switch that would turn their step into a different idea.
 */
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { homophonicSymbolCount, type RuleStep, ruleLimits } from "@/labs/secret-messages"
import { Stepper, Word } from "./step-fields"
import { TableEditor } from "./table-editor"

export type Change = (step: unknown) => string | undefined

export function StepEditor({
    step,
    change,
    renewLetters
}: {
    step: RuleStep
    /** Returns why the engine refused the change, or nothing when it was made. */
    change: Change
    renewLetters: () => void
}) {
    const [refused, setRefused] = useState<string>()
    const apply: Change = (next) => {
        const reason = change(next)
        setRefused(reason)
        return reason
    }
    return (
        <div className="flex flex-col gap-3">
            <Fields step={step} change={apply} renewLetters={renewLetters} />
            {refused ? <output className="text-fail text-sm">✗ {refused}</output> : null}
        </div>
    )
}

function Fields({
    step,
    change,
    renewLetters
}: {
    step: RuleStep
    change: Change
    renewLetters: () => void
}) {
    switch (step.kind) {
        case "replace":
            return <TableEditor step={step} change={change} />
        case "columns":
            return (
                <Stepper
                    label="Letters in each row"
                    value={step.columns}
                    {...ruleLimits.columns}
                    onChange={(columns) => change({ ...step, columns })}
                />
            )
        case "decoys":
            return (
                <>
                    <Stepper
                        label="Message letters between extra ones"
                        value={step.every}
                        {...ruleLimits.decoyEvery}
                        onChange={(every) => change({ ...step, every })}
                    />
                    <Word
                        label="Extra letters"
                        value={step.letters}
                        maxLength={ruleLimits.decoyLetters}
                        onChange={(letters) => change({ ...step, letters })}
                    />
                </>
            )
        case "several-symbols":
            return (
                <fieldset className="flex flex-wrap gap-2">
                    <legend className="mb-2 text-sm">How many numbers are on your list</legend>
                    {(["light", "balanced"] as const).map((spread) => (
                        <Button
                            key={spread}
                            tone={step.spread === spread ? "primary" : "quiet"}
                            aria-pressed={step.spread === spread}
                            onClick={() => change({ ...step, spread })}
                        >
                            {homophonicSymbolCount(spread)}
                        </Button>
                    ))}
                </fieldset>
            )
        case "move": {
            const { amount } = step
            const set = (next: object) => change({ ...step, amount: { ...amount, ...next } })
            if (amount.kind === "fixed") {
                return (
                    <Stepper
                        label="Places forward in the alphabet"
                        value={amount.by}
                        min={1}
                        max={25}
                        onChange={(by) => set({ by })}
                    />
                )
            }
            if (amount.kind === "position") {
                return (
                    <>
                        <Stepper
                            label="Places the first letter moves"
                            value={amount.start}
                            min={0}
                            max={25}
                            onChange={(start) => set({ start })}
                        />
                        <Stepper
                            label="Places added for each next letter"
                            value={amount.step}
                            min={1}
                            max={25}
                            onChange={(by) => set({ step: by })}
                        />
                    </>
                )
            }
            if (amount.kind === "keyword") {
                return (
                    <Word
                        label="Your word"
                        value={amount.keyword}
                        maxLength={ruleLimits.keyword}
                        onChange={(keyword) => set({ keyword })}
                    />
                )
            }
            return (
                <div className="flex flex-col items-start gap-2">
                    <p className="break-all font-mono text-sm">{amount.key.slice(0, 18)}…</p>
                    <p className="text-ink-soft text-sm">
                        {amount.key.length} random letters, made on this phone.
                    </p>
                    <Button tone="quiet" onClick={renewLetters}>
                        Make new random letters
                    </Button>
                </div>
            )
        }
        case "reverse":
            return null
    }
}
