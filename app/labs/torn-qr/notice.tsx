/** What the screen says when it has no rule to show. Each one keeps what the learner typed. */
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { type QrDetailKey, qrDetailQuestions } from "@/labs/torn-qr"
import type { Notice } from "./invent-state"

const box = "mt-4 flex flex-col items-start gap-3 border-accent border-l-3 bg-accent-soft px-4 py-3"
const outside = "This lab only follows rules about which 1s and 0s you send."

function words(notice: Exclude<Notice, { kind: "needs-detail" }>): string {
    switch (notice.kind) {
        case "named-method":
            return "Your friend has a pencil and your 4 bits. What do they write down, step by step?"
        case "not-a-cipher":
            return outside
        case "unsupported":
            return "This lab can’t follow a rule like that yet."
        case "unavailable":
            return "Typing a rule needs the internet. Write what you’d send for a few messages instead."
        case "example":
            return notice.reason
    }
}

export function NoticeText({
    notice,
    onAnswer,
    onByHand
}: {
    notice: Notice
    onAnswer: (detail: QrDetailKey, answer: string) => void
    /** Present while the learner is describing their rule in words. */
    onByHand?: () => void
}) {
    if (notice.kind === "needs-detail") {
        return <Question key={notice.detail} detail={notice.detail} onAnswer={onAnswer} />
    }
    const offerHand = notice.kind === "not-a-cipher" || notice.kind === "unsupported"
    return (
        <output className={box}>
            <p>{words(notice)}</p>
            {offerHand && onByHand ? (
                <Button tone="quiet" onClick={onByHand}>
                    Write what you’d send instead
                </Button>
            ) : null}
        </output>
    )
}

function Question({
    detail,
    onAnswer
}: {
    detail: QrDetailKey
    onAnswer: (detail: QrDetailKey, answer: string) => void
}) {
    const [answer, setAnswer] = useState("")
    return (
        <form
            className={box}
            onSubmit={(event) => {
                event.preventDefault()
                if (answer.trim()) onAnswer(detail, answer)
            }}
        >
            <label className="block self-stretch">
                <span className="mb-2 block font-medium">{qrDetailQuestions[detail]}</span>
                <input
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    maxLength={80}
                    autoComplete="off"
                    enterKeyHint="done"
                    className="block w-full rounded-tile border border-control bg-surface p-3 text-base"
                />
            </label>
            <Button type="submit" tone="quiet" disabled={!answer.trim()}>
                Answer
            </Button>
        </form>
    )
}
