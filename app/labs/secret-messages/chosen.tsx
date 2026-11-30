/** One rule, step by step on the learner's message, with the learner's own values to change. */
import { Button } from "@/components/ui/button"
import {
    describeRule,
    friendCheck,
    type Message,
    type Rule,
    type RuleStep
} from "@/labs/secret-messages"
import { WhatGetsSent } from "./reading"
import { type EditContext, editStep, outputsByStep, removeStep } from "./rule-edit"
import { StepEditor } from "./step-editor"
import { Stuck, Trace } from "./trace"

export function Chosen({
    rule,
    unseen,
    message,
    context,
    onEdit,
    onKeepUnseen
}: {
    rule: Rule
    unseen: readonly string[]
    message: Message
    context: EditContext
    /** Nothing is passed when the last step is removed. */
    onEdit: (rule: Rule | undefined) => void
    onKeepUnseen?: () => void
}) {
    const description = describeRule(rule)
    const outputs = outputsByStep(rule, message)
    const friend = friendCheck(rule, message)
    const replaceIndex = rule.steps.findIndex((step) => step.kind === "replace")
    const replaceStep = replaceIndex >= 0 ? rule.steps[replaceIndex] : undefined

    const change = (index: number) => (step: unknown) => {
        const made = editStep(rule, index, step, context)
        if (made.kind === "invalid") return made.reason
        onEdit(made.rule)
    }
    /** An empty key is too short, so the edit replaces it with new letters. */
    const renewLetters = (index: number, step: RuleStep) => () => {
        if (step.kind !== "move") return
        change(index)({ ...step, amount: { kind: "pad", key: "" } })
    }

    return (
        <>
            <h2 className="editorial-sub" tabIndex={-1} data-reading>
                Here’s what your friend will do
            </h2>
            <p className="mt-2 text-ink-soft text-sm">
                Your friend undoes these steps to read it. Here they are on your first words.
            </p>
            <p className="mt-4 mb-1 text-ink-soft text-[length:var(--text-label)]">
                Your message starts
            </p>
            <Trace label="Your message starts" output={message.letters} />
            <ol className="index-list mt-3">
                {rule.steps.map((step, index) => (
                    <li key={`${index}-${step.kind}`} className="step">
                        <p className="leading-snug">
                            <span className="mr-2 font-mono text-ink-soft text-[length:var(--text-label)]">
                                {index + 1}
                            </span>
                            {description[index]}
                        </p>
                        {friend.kind === "ambiguous" && friend.stepIndex === index ? (
                            <Stuck
                                friend={friend}
                                before={outputs[index - 1] ?? message.letters}
                                after={outputs[index] ?? ""}
                            />
                        ) : (
                            <Trace
                                label={`After step ${index + 1}`}
                                output={outputs[index] ?? ""}
                            />
                        )}
                        <details>
                            <summary className="disclosure">Change step {index + 1}</summary>
                            <div className="flex flex-col items-start gap-3 pb-2">
                                <StepEditor
                                    step={step}
                                    change={change(index)}
                                    renewLetters={renewLetters(index, step)}
                                />
                                <Button
                                    tone="bare"
                                    className="px-0"
                                    onClick={() => onEdit(removeStep(rule, index, context))}
                                >
                                    Remove this step
                                </Button>
                            </div>
                        </details>
                    </li>
                ))}
            </ol>
            {unseen.length > 0 ? (
                <div className="paper-slip mt-3 flex flex-col gap-2 text-sm">
                    <p>
                        Your examples never used{" "}
                        <span className="font-mono">{unseen.join(", ")}</span>. What should they
                        become?
                    </p>
                    {replaceStep?.kind === "replace" ? (
                        <div className="flex flex-wrap gap-2">
                            {unseen.slice(0, 6).map((letter) => (
                                <label key={letter} className="flex items-center gap-1 font-mono">
                                    <span>{letter}→</span>
                                    <input
                                        aria-label={`What ${letter} becomes`}
                                        maxLength={2}
                                        placeholder={letter}
                                        className="field w-12 text-center font-mono uppercase"
                                        onChange={(event) => {
                                            const next = event.target.value.trim().toUpperCase()
                                            if (!next) return
                                            const table = [
                                                ...replaceStep.table.filter(
                                                    (entry) => entry.from !== letter
                                                ),
                                                { from: letter, to: next }
                                            ]
                                            change(replaceIndex)({ ...replaceStep, table })
                                        }}
                                    />
                                </label>
                            ))}
                        </div>
                    ) : null}
                    {onKeepUnseen ? (
                        <Button tone="bare" className="self-start px-0" onClick={onKeepUnseen}>
                            Keep them as they are
                        </Button>
                    ) : null}
                </div>
            ) : null}
            <p className="mt-4 mb-1 section-label">What gets sent</p>
            <WhatGetsSent rule={rule} message={message} />
        </>
    )
}
