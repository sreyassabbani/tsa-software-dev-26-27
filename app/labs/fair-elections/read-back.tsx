import { useState } from "react"
import { maxSentence } from "@/app/translator/request"
import { DetailPrompt } from "@/components/stage/decision-prompt"
import { Button } from "@/components/ui/button"
import {
    type DetailKey,
    detailQuestions,
    rehearsedDetailAnswers,
    type VotingRule
} from "@/labs/fair-elections"
import { dinner, dinnerSampleLabel } from "@/labs/fair-elections/dinner"
import { CompareReadings } from "./compare-readings"
import { VotingPlayback } from "./playback"

export function ReadBack({
    rule,
    onConfirm,
    onEdit
}: {
    rule: VotingRule
    onConfirm: () => void
    onEdit: () => void
}) {
    const [ready, setReady] = useState(false)
    return (
        <VotingPlayback election={dinner} label={dinnerSampleLabel} rule={rule} onReady={setReady}>
            {ready ? (
                <div className="border-rule border-t pt-3">
                    <h2 className="editorial-sub">Is this what you meant?</h2>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <Button onClick={onConfirm}>Yes, try it</Button>
                        <Button tone="bare" onClick={onEdit}>
                            Change my rule
                        </Button>
                    </div>
                </div>
            ) : (
                <Button tone="bare" className="justify-self-start" onClick={onEdit}>
                    Change my rule
                </Button>
            )}
        </VotingPlayback>
    )
}

export function Readings({
    rules,
    onPick
}: {
    rules: readonly [VotingRule, VotingRule, ...VotingRule[]]
    onPick: (rule: VotingRule) => void
}) {
    const [offset, setOffset] = useState(0)
    const first = rules[offset] ?? rules[0]
    const second = rules[offset + 1] ?? rules[1]
    return (
        <>
            <CompareReadings
                key={offset}
                election={dinner}
                label={dinnerSampleLabel}
                rules={[first, second]}
                onChoose={onPick}
            />
            {rules.length > 2 ? (
                <div className="flex gap-2">
                    <Button
                        tone="bare"
                        disabled={offset === 0}
                        onClick={() => setOffset(offset - 1)}
                    >
                        Earlier readings
                    </Button>
                    <Button
                        tone="bare"
                        disabled={offset + 2 >= rules.length}
                        onClick={() => setOffset(offset + 1)}
                    >
                        More readings
                    </Button>
                </div>
            ) : null}
        </>
    )
}

export function MissingDetail({
    detail,
    text,
    onAnswer
}: {
    detail: DetailKey
    text: string
    onAnswer: (answer: string) => void
}) {
    // The question is supplied by this lab, even when the translator identifies the gap.
    const question = detailQuestions[detail]
    const remaining = maxSentence - text.trim().length - 1
    if (remaining <= 0) return <p>Shorten your sentence to make room for the answer.</p>
    if (detail !== "tie-break") {
        return (
            <DetailPrompt
                question={question}
                maxLength={remaining}
                onAnswer={onAnswer}
                submitLabel="Add this to my rule"
            />
        )
    }
    const answers = [
        ["Use alphabetical order", rehearsedDetailAnswers.alphabetical],
        ["Flip a coin", rehearsedDetailAnswers.draw]
    ] as const
    return (
        <div className="grid max-w-xl gap-2">
            <h2 className="text-lg font-semibold">{question}</h2>
            <div className="flex flex-wrap gap-2">
                {answers
                    .filter(([, answer]) => answer.length <= remaining)
                    .map(([label, answer]) => (
                        <Button key={answer} tone="quiet" onClick={() => onAnswer(answer)}>
                            {label}
                        </Button>
                    ))}
            </div>
            <details>
                <summary className="min-h-11 py-3 font-semibold">Say it in your own words</summary>
                <DetailPrompt
                    question="What should happen in a tie?"
                    submitLabel="Add this to my rule"
                    maxLength={remaining}
                    onAnswer={onAnswer}
                />
            </details>
        </div>
    )
}
