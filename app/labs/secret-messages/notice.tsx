/** What the screen says when it has no rule to show. Each one keeps what the learner typed. */
import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { NotACipher } from "@/engine/translation"
import { type DetailKey, detailQuestions } from "@/labs/secret-messages"
import type { Notice } from "./invent-state"

const outside: Readonly<Record<NotACipher, string>> = {
    hiding: "This lab can’t hide a message inside other writing. It only scrambles the letters.",
    "code-words": "This lab can’t swap whole words for other words. It works on letters.",
    other: "I couldn’t find a way to scramble the letters in that."
}

function words(notice: Exclude<Notice, { kind: "needs-detail" }>): string {
    switch (notice.kind) {
        case "named-method":
            return "Your friend has a pencil and this message. What do they do, step by step?"
        case "not-a-cipher":
            return outside[notice.what]
        case "unsupported":
            return "This lab can’t follow a rule like that yet."
        case "unavailable":
            return "Typing a rule needs the internet. Scramble a few words yourself instead."
        case "example":
            return notice.reason
    }
}

const numbers: readonly DetailKey[] = ["shift-amount", "column-count", "decoy-spacing"]

export function NoticeText({
    notice,
    onAnswer,
    onByHand
}: {
    notice: Notice
    onAnswer: (detail: DetailKey, answer: string) => void
    /** Present while the learner is describing their rule in words. */
    onByHand?: () => void
}) {
    if (notice.kind === "needs-detail") {
        return <Question key={notice.detail} detail={notice.detail} onAnswer={onAnswer} />
    }
    const offerHand = notice.kind === "not-a-cipher" || notice.kind === "unsupported"
    return (
        <output className="notice" tabIndex={-1} data-reading>
            <p>{words(notice)}</p>
            {offerHand && onByHand ? (
                <Button tone="quiet" onClick={onByHand}>
                    Scramble the first few words yourself
                </Button>
            ) : null}
        </output>
    )
}

function Question({
    detail,
    onAnswer
}: {
    detail: DetailKey
    onAnswer: (detail: DetailKey, answer: string) => void
}) {
    const [answer, setAnswer] = useState("")
    return (
        <form
            className="notice"
            tabIndex={-1}
            data-reading
            onSubmit={(event) => {
                event.preventDefault()
                if (answer.trim()) onAnswer(detail, answer)
            }}
        >
            <label className="block">
                <span className="mb-2 block font-medium">{detailQuestions[detail]}</span>
                <input
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    inputMode={numbers.includes(detail) ? "numeric" : "text"}
                    maxLength={80}
                    autoComplete="off"
                    enterKeyHint="done"
                    className="field"
                />
            </label>
            <Button type="submit" tone="quiet" disabled={!answer.trim()}>
                Answer
            </Button>
        </form>
    )
}
