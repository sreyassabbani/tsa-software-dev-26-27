import { useId } from "react"
import { symbolsOf } from "@/app/labs/secret-messages/rule-view"
import { describeRule } from "@/labs/secret-messages/describe"
import type { Rule } from "@/labs/secret-messages/rule"
import { encryptRule } from "@/labs/secret-messages/rule-run"
import { type ChoiceList, Choices, More, Opening } from "./parts"
import { Tape } from "./playback"
import { runSample } from "./sample"
import { compare, detail } from "./script"
import { answer as addAnswer, message, sentenceLimit, spoken, type Writing } from "./writing"

export function DetailCard({
    writing,
    question,
    answer,
    onAnswer,
    onSubmit,
    onEdit
}: {
    writing: Writing
    question: keyof typeof detail.questions
    answer: string
    onAnswer?: (answer: string) => void
    onSubmit?: () => void
    onEdit?: () => void
}) {
    const id = useId()
    const tooLong = spoken(addAnswer(writing, question, answer)).length > sentenceLimit
    const prompt =
        question === "what-happens" && /\b(?:code|secret) word\b/i.test(writing.sentence)
            ? detail.codeWord
            : detail.questions[question]
    return (
        <>
            <Opening>{detail.title}</Opening>
            {onAnswer ? (
                <form
                    className="grid max-w-xl gap-3"
                    onSubmit={(event) => {
                        event.preventDefault()
                        if (answer.trim() && !tooLong) onSubmit?.()
                    }}
                >
                    <label htmlFor={id} className="font-semibold">
                        {prompt}
                    </label>
                    <input
                        id={id}
                        className="field"
                        aria-label={`${prompt} ${detail.box}`}
                        value={answer}
                        maxLength={120}
                        onChange={(event) => onAnswer(event.target.value)}
                    />
                    {tooLong ? <output>{detail.tooLong}</output> : null}
                    <Choices
                        submitFirst
                        choices={[
                            {
                                label: detail.submit,
                                disabled: !answer.trim() || tooLong,
                                onClick: () => onSubmit?.()
                            },
                            onEdit && { label: compare.changeWords, quiet: true, onClick: onEdit }
                        ]}
                    />
                </form>
            ) : (
                <p className="break-words">
                    {prompt} {answer}
                </p>
            )}
            <More label={detail.said}>
                <p className="break-words">{detail.opening(writing.sentence.trim())}</p>
            </More>
        </>
    )
}

export function CompareCard({
    writing,
    rules,
    picked,
    onPick,
    choices
}: {
    writing: Writing
    rules: readonly Rule[]
    picked?: Rule
    onPick?: (rule: Rule) => void
    choices?: ChoiceList
}) {
    const outputs = rules.map((rule) => encryptRule(rule, message))
    const same = new Set(outputs).size === 1
    const sample =
        same &&
        compare.samples.find(
            (text) => new Set(rules.map((rule) => runSample(rule, text).scrambled)).size > 1
        )
    const tokens = (sample ? rules.map((rule) => runSample(rule, sample).scrambled) : outputs).map(
        symbolsOf
    )
    const first = tokens[0] ?? []
    const difference = Math.max(
        0,
        Array.from(
            { length: Math.max(...tokens.map((row) => row.length)) },
            (_, index) => index
        ).find((index) => tokens.some((row) => row[index] !== first[index])) ?? 0
    )
    const start = Math.max(0, difference - 3)
    return (
        <>
            <Opening>{writing.way === "words" ? compare.title : compare.handTitle}</Opening>
            <p>{same ? compare.same : compare.each}</p>
            {sample ? (
                <p className="paper-tape">
                    {compare.sample} · {sample}
                </p>
            ) : null}
            <ol className="note-ways" data-count={rules.length}>
                {rules.map((rule, at) => {
                    const [first, ...rest] = describeRule(rule)
                    return (
                        <li key={JSON.stringify(rule)} data-picked={picked === rule || undefined}>
                            <Tape
                                label={compare.way(at + 1)}
                                tokens={tokens[at]?.slice(start, start + 8) ?? []}
                            />
                            <p>{first}</p>
                            {rest.length ? (
                                <More label={compare.more}>
                                    {rest.map((line) => (
                                        <p key={line}>{line}</p>
                                    ))}
                                </More>
                            ) : null}
                            {onPick ? (
                                <Choices
                                    choices={[
                                        {
                                            label: compare.meant(at + 1),
                                            onClick: () => onPick(rule)
                                        }
                                    ]}
                                />
                            ) : null}
                        </li>
                    )
                })}
            </ol>
            <Choices choices={choices} />
        </>
    )
}
