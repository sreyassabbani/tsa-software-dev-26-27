/** One rule, read back step by step, with the learner's own values to change. */
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    describeQrRule,
    friendCheck,
    friendEvidence,
    type QrRule,
    type QrRuleResult
} from "@/labs/torn-qr"
import { removeStep, replaceStep } from "./rule-edit"
import { StepFields } from "./step-fields"

export function Chosen({
    rule,
    onEdit,
    onWrite
}: {
    rule: QrRule
    onEdit: (rule: QrRule) => void
    /** Present when the rule was worked out from messages written by hand. */
    onWrite?: () => void
}) {
    const [refused, setRefused] = useState<string>()
    const [start, ...steps] = describeQrRule(rule)
    const friend = friendCheck(rule)
    const apply = (made: QrRuleResult) => {
        setRefused(made.kind === "invalid" ? made.reason : undefined)
        if (made.kind === "valid") onEdit(made.rule)
    }

    return (
        <section>
            <h2 className="editorial-sub" tabIndex={-1} data-reading>
                Here’s what you’ll send
            </h2>
            <p className="mt-3 text-[length:var(--text-body)] leading-snug">{start}</p>
            <ol className="index-list mt-3">
                {rule.steps.map((step, index) => (
                    // Editing a value keeps the step open, so its place is its identity.
                    <li key={`${index}-${step.kind}`} className="border-rule border-b pt-3">
                        <p className="text-[length:var(--text-body)] leading-snug">
                            <span className="mr-2 font-mono text-ink-soft text-[length:var(--text-label)]">
                                {index + 1}
                            </span>
                            {steps[index]}
                        </p>
                        <details>
                            <summary className="disclosure underline underline-offset-4">
                                Change step {index + 1}
                            </summary>
                            <div className="flex flex-col items-start gap-2 pb-2">
                                <StepFields
                                    step={step}
                                    onChange={(next) => apply(replaceStep(rule, index, next))}
                                />
                                <Button
                                    tone="bare"
                                    className="px-0"
                                    onClick={() => apply(removeStep(rule, index))}
                                >
                                    Remove this step
                                </Button>
                            </div>
                        </details>
                    </li>
                ))}
            </ol>
            {refused ? (
                <output className="mt-2 block text-fail text-[length:var(--text-mono-data)]">
                    {refused}
                </output>
            ) : null}
            {friend.kind === "collision" ? (
                <p className="mt-3 text-fail text-[length:var(--text-mono-data)]">
                    ✗ {friendEvidence(friend)}
                </p>
            ) : null}
            {onWrite ? (
                <Button tone="bare" className="px-0" onClick={onWrite}>
                    Not what you meant? Write one more message
                </Button>
            ) : null}
        </section>
    )
}
