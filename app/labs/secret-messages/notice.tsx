/** What the screen says when it has no rule to show. Each one keeps what the learner typed. */
import { type NoticeCopy, SharedNoticeText } from "@/app/labs/shared/notice-text"
import type { NotACipher } from "@/engine/translation"
import { type DetailKey, detailQuestions } from "@/labs/secret-messages"
import type { Notice } from "./invent-state"

const outside: Readonly<Record<NotACipher, string>> = {
    hiding: "This lab can’t hide a message inside other writing. It only scrambles the letters.",
    "code-words": "This lab can’t swap whole words for other words. It works on letters.",
    other: "I couldn’t find a way to scramble the letters in that."
}

const copy: NoticeCopy<DetailKey> = {
    questions: detailQuestions,
    numericDetails: ["shift-amount", "column-count", "decoy-spacing"],
    namedMethod: "Your friend has a pencil and this message. What do they do, step by step?",
    notACipher: (what) => outside[what],
    unsupported: "This lab can’t follow a rule like that yet.",
    unavailable: "We couldn’t read that rule right now. Scramble a few words yourself instead.",
    byHandLabel: "Scramble the first few words yourself",
    boxClass: "notice",
    inputClass: "field",
    focusOnShow: true
}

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
    return <SharedNoticeText notice={notice} copy={copy} onAnswer={onAnswer} onByHand={onByHand} />
}
