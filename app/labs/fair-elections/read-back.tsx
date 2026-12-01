import { Check, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { maxSentence } from "@/app/translator/request"
import { DetailPrompt } from "@/components/stage/decision-prompt"
import { Button } from "@/components/ui/button"
import { type DetailKey, rehearsedDetailAnswers, type VotingRule } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { CompareReadings } from "./compare-readings"
import { CardHeading } from "./compose-rule"
import { VotingPlayback } from "./playback"
import { problem, readBack, reading } from "./script"

export function ReadBack({
    rule,
    byHand,
    sentence,
    onConfirm,
    onEdit
}: {
    rule: VotingRule
    byHand: boolean
    sentence: string
    onConfirm?: () => void
    onEdit?: () => void
}) {
    const [ready, setReady] = useState(false)
    const ask = useRef<HTMLDivElement>(null)
    // On a phone the question lands below the fold, and a first-time judge missed it.
    // "nearest" scrolls only as far as needed, so the result line stays in view.
    useEffect(() => {
        if (!ready) return
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ask.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" })
    }, [ready])
    return (
        <>
            <CardHeading mood="reading">{byHand ? readBack.byHand : readBack.opening}</CardHeading>
            {!byHand && sentence && onConfirm ? (
                <blockquote className="dinner-quote">
                    <q>{sentence}</q>
                </blockquote>
            ) : null}
            <VotingPlayback
                election={dinner}
                label={problem.ballots}
                rule={rule}
                onReady={onConfirm ? setReady : undefined}
                finished={!onConfirm}
            >
                {ready || !onConfirm ? (
                    <div ref={ask} className="scroll-mb-4 border-rule border-t pt-3">
                        <h3 className="editorial-sub">{readBack.ask}</h3>
                        {onConfirm ? (
                            <div className="mt-2 flex flex-wrap gap-2">
                                <Button onClick={onConfirm}>
                                    <Check size={18} aria-hidden="true" />
                                    {readBack.confirm}
                                </Button>
                                <Button tone="bare" onClick={onEdit}>
                                    <X size={18} className="dinner-owner-icon" aria-hidden="true" />
                                    {readBack.change}
                                </Button>
                            </div>
                        ) : null}
                    </div>
                ) : null}
            </VotingPlayback>
        </>
    )
}

export function Readings({
    rules,
    onPick,
    picked
}: {
    rules: readonly [VotingRule, VotingRule, ...VotingRule[]]
    onPick?: (rule: VotingRule) => void
    picked?: VotingRule
}) {
    const pickedIndex = picked
        ? rules.findIndex((rule) => JSON.stringify(rule) === JSON.stringify(picked))
        : 0
    const [offset, setOffset] = useState(Math.max(0, pickedIndex - 1))
    const first = rules[offset] ?? rules[0]
    const second = rules[offset + 1] ?? rules[1]
    return (
        <>
            <CardHeading mood="reading">{reading.ambiguous}</CardHeading>
            <CompareReadings
                key={offset}
                election={dinner}
                label={problem.ballots}
                rules={[first, second]}
                onChoose={onPick}
            />
            {rules.length > 2 && onPick ? (
                <div className="flex flex-wrap gap-2">
                    <Button
                        tone="bare"
                        disabled={offset === 0}
                        onClick={() => setOffset(offset - 1)}
                    >
                        {reading.earlier}
                    </Button>
                    <Button
                        tone="bare"
                        disabled={offset + 2 >= rules.length}
                        onClick={() => setOffset(offset + 1)}
                    >
                        {reading.more}
                    </Button>
                </div>
            ) : null}
        </>
    )
}

export function MissingDetail({
    detail,
    text,
    onAnswer,
    onEdit,
    onHand,
    onInput,
    answer
}: {
    detail: DetailKey
    text: string
    onAnswer?: (answer: string) => void
    onEdit?: () => void
    onHand?: () => void
    onInput?: (answer: string) => void
    answer?: string
}) {
    const question = reading.questions[detail]
    const remaining = maxSentence - text.trim().length - 1
    const tie = detail === "tie-break"
    const answers = [
        [reading.alphabetical, rehearsedDetailAnswers.alphabetical],
        [reading.draw, rehearsedDetailAnswers.draw]
    ] as const
    const form = onAnswer ? (
        <DetailPrompt
            question={question}
            submitLabel={reading.add}
            maxLength={remaining}
            onAnswer={onAnswer}
            value={answer ?? ""}
            onChange={onInput}
        />
    ) : null
    return (
        <>
            <CardHeading>
                {detail === "nobody-beats-all" ? reading.cycle : reading.missing}
            </CardHeading>
            {onAnswer ? (
                <blockquote className="dinner-quote">
                    <q>{text}</q>
                </blockquote>
            ) : null}
            {!onAnswer ? (
                <>
                    <p className="font-semibold">{question}</p>
                    {answer ? (
                        <p>
                            <q>{answer}</q>
                        </p>
                    ) : null}
                </>
            ) : remaining <= 0 ? (
                <>
                    <p>{reading.tooLong}</p>
                    <Button tone="quiet" className="justify-self-start" onClick={onEdit}>
                        {reading.revise}
                    </Button>
                </>
            ) : tie ? (
                <>
                    <h3 className="editorial-sub">{question}</h3>
                    <div className="flex flex-wrap gap-2">
                        {answers
                            .filter(([, value]) => value.length <= remaining)
                            .map(([label, value]) => (
                                <Button key={value} tone="quiet" onClick={() => onAnswer(value)}>
                                    {label}
                                </Button>
                            ))}
                    </div>
                    <details open={answer ? true : undefined}>
                        <summary className="min-h-11 cursor-pointer py-3 font-semibold">
                            {reading.ownWords}
                        </summary>
                        {form}
                    </details>
                </>
            ) : (
                form
            )}
            {onHand ? (
                <div className="flex flex-wrap gap-2">
                    <Button tone="bare" onClick={onHand}>
                        {reading.fallback}
                    </Button>
                    {detail !== "tie-break" && remaining > 0 ? (
                        <Button tone="bare" onClick={onEdit}>
                            {reading.reviseSentence}
                        </Button>
                    ) : null}
                </div>
            ) : null}
        </>
    )
}
