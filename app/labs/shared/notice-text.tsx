import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { NotACipher } from "@/engine/translation"

export type SharedNotice<Detail extends string> =
    | { readonly kind: "needs-detail"; readonly detail: Detail }
    | { readonly kind: "named-method" }
    | { readonly kind: "not-a-cipher"; readonly what: NotACipher }
    | { readonly kind: "unsupported" }
    | { readonly kind: "unavailable" }
    | { readonly kind: "example"; readonly reason: string }

export type NoticeCopy<Detail extends string> = {
    readonly questions: Readonly<Record<Detail, string>>
    readonly numericDetails?: readonly Detail[]
    readonly namedMethod: string
    readonly notACipher: (what: NotACipher) => string
    readonly unsupported: string
    readonly unavailable: string
    readonly byHandLabel: string
    readonly boxClass: string
    readonly inputClass: string
    readonly focusOnShow?: boolean
}

function noticeWords<Detail extends string>(
    notice: Exclude<SharedNotice<Detail>, { kind: "needs-detail" }>,
    copy: NoticeCopy<Detail>
): string {
    switch (notice.kind) {
        case "named-method":
            return copy.namedMethod
        case "not-a-cipher":
            return copy.notACipher(notice.what)
        case "unsupported":
            return copy.unsupported
        case "unavailable":
            return copy.unavailable
        case "example":
            return notice.reason
    }
}

export function SharedNoticeText<Detail extends string>({
    notice,
    copy,
    onAnswer,
    onByHand
}: {
    notice: SharedNotice<Detail>
    copy: NoticeCopy<Detail>
    onAnswer: (detail: Detail, answer: string) => void
    onByHand?: () => void
}) {
    if (notice.kind === "needs-detail") {
        return (
            <Question key={notice.detail} detail={notice.detail} copy={copy} onAnswer={onAnswer} />
        )
    }
    const offerHand = notice.kind === "not-a-cipher" || notice.kind === "unsupported"
    const focusProps = copy.focusOnShow ? { tabIndex: -1, "data-reading": "" } : {}
    return (
        <output className={copy.boxClass} {...focusProps}>
            <p>{noticeWords(notice, copy)}</p>
            {offerHand && onByHand ? (
                <Button tone="quiet" onClick={onByHand}>
                    {copy.byHandLabel}
                </Button>
            ) : null}
        </output>
    )
}

function Question<Detail extends string>({
    detail,
    copy,
    onAnswer
}: {
    detail: Detail
    copy: NoticeCopy<Detail>
    onAnswer: (detail: Detail, answer: string) => void
}) {
    const [answer, setAnswer] = useState("")
    const focusProps = copy.focusOnShow ? { tabIndex: -1, "data-reading": "" } : {}
    const numeric = copy.numericDetails?.includes(detail) ?? false
    return (
        <form
            className={copy.boxClass}
            {...focusProps}
            onSubmit={(event) => {
                event.preventDefault()
                if (answer.trim()) onAnswer(detail, answer)
            }}
        >
            <label className="block self-stretch">
                <span className="mb-2 block font-medium">{copy.questions[detail]}</span>
                <input
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    inputMode={numeric ? "numeric" : "text"}
                    maxLength={80}
                    autoComplete="off"
                    enterKeyHint="done"
                    className={copy.inputClass}
                />
            </label>
            <Button type="submit" tone="quiet" disabled={!answer.trim()}>
                Answer
            </Button>
        </form>
    )
}
