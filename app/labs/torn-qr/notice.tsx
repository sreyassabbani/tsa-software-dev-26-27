/** What the screen says when it has no rule to show. Each one keeps what the learner typed. */
import { type NoticeCopy, SharedNoticeText } from "@/app/labs/shared/notice-text"
import { type QrDetailKey, qrDetailQuestions } from "@/labs/torn-qr"
import type { Notice } from "./invent-state"

const copy: NoticeCopy<QrDetailKey> = {
    questions: qrDetailQuestions,
    namedMethod: "Your friend has a pencil and your 4 bits. What do they write down, step by step?",
    notACipher: () => "This lab only follows rules about which 1s and 0s you send.",
    unsupported: "This lab can’t follow a rule like that yet.",
    unavailable:
        "We couldn’t read that rule right now. Write what you’d send for a few messages instead.",
    byHandLabel: "Write what you’d send instead",
    boxClass:
        "mt-4 flex flex-col items-start gap-3 border-accent border-l-3 bg-accent-soft px-4 py-3",
    inputClass: "field block"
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
    return <SharedNoticeText notice={notice} copy={copy} onAnswer={onAnswer} onByHand={onByHand} />
}
