/** The cards between the learner's words and their steps: a question, a choice, or a gap. */
import { useId, useState } from "react"
import { formatScrambled } from "@/app/labs/secret-messages/rule-view"
import { describeRule } from "@/labs/secret-messages/describe"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { encryptRule } from "@/labs/secret-messages/rule-run"
import { type ChoiceList, Choices, Opening } from "./parts"
import { compare, detail, hand, unreadable } from "./script"
import type { Unreadable } from "./trail"
import { message, type Writing } from "./writing"

/** The opening of the note as a rule would send it. */
export const openingAfter = (rule: Rule, length = 28) =>
    `${formatScrambled(message.text, encryptRule(rule, message)).slice(0, length)}…`

export function DetailCard({
    writing,
    question,
    answer,
    onAnswer,
    onSubmit
}: {
    writing: Writing
    question: keyof typeof detail.questions
    answer: string
    onAnswer?: (answer: string) => void
    onSubmit?: () => void
}) {
    const id = useId()
    return (
        <>
            <Opening>{detail.opening(writing.sentence.trim())}</Opening>
            <p>{detail.need}</p>
            <p className="font-semibold">{detail.questions[question]}</p>
            {onAnswer ? (
                <form
                    className="grid max-w-xl gap-3"
                    onSubmit={(event) => {
                        event.preventDefault()
                        if (answer.trim()) onSubmit?.()
                    }}
                >
                    <label htmlFor={id} className="text-ink-soft text-sm">
                        {detail.box}
                    </label>
                    <input
                        id={id}
                        className="field"
                        value={answer}
                        maxLength={120}
                        onChange={(event) => onAnswer(event.target.value)}
                    />
                    <Choices
                        choices={[
                            {
                                label: detail.submit,
                                disabled: !answer.trim(),
                                onClick: () => onSubmit?.()
                            }
                        ]}
                    />
                </form>
            ) : null}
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
    return (
        <>
            <Opening>{compare.opening(rules.length, writing.way)}</Opening>
            <p>{compare.each}</p>
            <ol className="note-ways">
                {rules.map((rule, at) => (
                    <li key={JSON.stringify(rule)} data-picked={picked === rule || undefined}>
                        <p className="section-label">{compare.way(at + 1)}</p>
                        <ol className="note-step-lines">
                            {describeRule(rule).map((line) => (
                                <li key={line}>{line}</li>
                            ))}
                        </ol>
                        <p className="paper-tape break-words">{openingAfter(rule)}</p>
                        {onPick ? (
                            <Choices
                                choices={[
                                    { label: compare.meant(at + 1), onClick: () => onPick(rule) }
                                ]}
                            />
                        ) : null}
                    </li>
                ))}
            </ol>
            <Choices choices={choices} />
        </>
    )
}

export function unreadableLine(reason: Unreadable, sentence: string): string {
    switch (reason.kind) {
        case "named-method":
            return unreadable.namedMethod
        case "not-a-cipher":
            return unreadable.notACipher[reason.what] ?? unreadable.unsupported(sentence)
        case "unsupported":
            return unreadable.unsupported(sentence)
        case "offline":
            return unreadable.offline
        case "unavailable":
            return unreadable.unavailable
    }
}

export function UnseenCard({
    rule,
    unseen,
    onUse,
    onLeave
}: {
    rule: Rule
    unseen: readonly string[]
    onUse?: (rule: Rule) => void
    onLeave?: () => void
}) {
    const [put, setPut] = useState<Readonly<Record<string, string>>>({})
    const table = rule.steps.find((step) => step.kind === "replace")
    const filled = Object.entries(put).filter(([, to]) => to.trim())
    const made =
        table?.kind === "replace" && filled.length > 0
            ? createRule(
                  {
                      steps: rule.steps.map((step) =>
                          step === table
                              ? {
                                    ...table,
                                    table: [
                                        ...table.table,
                                        ...filled.map(([from, to]) => ({
                                            from,
                                            to: to.trim().toUpperCase()
                                        }))
                                    ]
                                }
                              : step
                      )
                  },
                  { letters: message.letters.length }
              )
            : undefined
    return (
        <>
            <Opening>{hand.unseen(unseen)}</Opening>
            {onUse ? (
                <>
                    <div className="flex flex-wrap gap-3">
                        {unseen.map((letter) => (
                            <label key={letter} className="flex items-center gap-1 font-mono">
                                <span aria-hidden="true">{letter} →</span>
                                <input
                                    aria-label={hand.unseenLabel(letter)}
                                    className="field w-14 text-center font-mono uppercase"
                                    maxLength={2}
                                    value={put[letter] ?? ""}
                                    onChange={(event) =>
                                        setPut({ ...put, [letter]: event.target.value })
                                    }
                                />
                            </label>
                        ))}
                    </div>
                    {made?.kind === "invalid" ? (
                        <p className="text-fail text-sm">{made.reason}</p>
                    ) : null}
                    <Choices
                        choices={[
                            {
                                label: hand.useLetters,
                                disabled: made?.kind !== "valid",
                                onClick: () => made?.kind === "valid" && onUse(made.rule)
                            },
                            { label: hand.leaveLetters, quiet: true, onClick: () => onLeave?.() }
                        ]}
                    />
                </>
            ) : null}
        </>
    )
}
