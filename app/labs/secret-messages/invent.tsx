/**
 * The blank page. The learner's words or hand-worked example become a rule,
 * which the engine reads back. Nothing here names or offers a way to scramble.
 */
import { type ReactNode, useEffect, useRef, useState } from "react"
import { translate as translateWords } from "@/app/translator/client"
import { inferFromExample, type MessageResult } from "@/labs/secret-messages"
import { Ask } from "./ask"
import { Chosen } from "./chosen"
import {
    addWord,
    afterExample,
    afterTranslation,
    answerDetail,
    choose,
    edited,
    type InventDraft,
    spokenRule
} from "./invent-state"
import { NoticeText } from "./notice"
import { freshPad, nextUnusedPad } from "./pad-history"
import { Choosing } from "./reading"

export function Invent({
    draft,
    parsed,
    used = [],
    onChange,
    lead,
    aside
}: {
    draft: InventDraft
    parsed: MessageResult
    /** Random letters already sent, which can't be sent again. */
    used?: readonly string[]
    onChange: (draft: InventDraft) => void
    /** Shown above the two ways in, such as the message itself. */
    lead: ReactNode
    aside?: ReactNode
}) {
    const message = parsed.kind === "valid" ? parsed.message : undefined
    const request = useRef<AbortController>(undefined)
    const [reading, setReading] = useState(false)
    const page = useRef<HTMLDivElement>(null)
    // Only a reading the learner just asked for moves the page; a saved one must not.
    const reveal = useRef(false)

    // An answer that arrives after the screen is gone must not overwrite the draft.
    useEffect(
        () => () => {
            request.current?.abort()
            request.current = undefined
        },
        []
    )
    useEffect(() => {
        if (!reveal.current) return
        reveal.current = false
        // The answer can be a reading or a question; the dock must not hide either.
        const heading = page.current?.querySelector<HTMLElement>("[data-reading]")
        heading?.focus({ preventScroll: true })
        heading?.scrollIntoView({ block: "start" })
    })

    const show = (next: InventDraft) => {
        reveal.current = true
        onChange(next)
    }
    const cancel = () => {
        request.current?.abort()
        request.current = undefined
        setReading(false)
    }
    const read = async (asked: InventDraft) => {
        if (!message) return
        cancel()
        const controller = new AbortController()
        request.current = controller
        setReading(true)
        onChange(asked)
        const reply = await translateWords("secret-messages", spokenRule(asked), controller.signal)
        // The learner stopped it, or asked again: this answer is no longer wanted.
        if (request.current !== controller) return
        setReading(false)
        show(afterTranslation(asked, reply, message))
    }

    const { shown } = draft
    const context = {
        letters: message?.letters.length ?? 0,
        used,
        newLetters: (length: number, sent: readonly string[]) =>
            sent.length > 0 ? nextUnusedPad(length, sent) : freshPad(length)
    }

    return (
        <div className="workbench" data-shown={shown.kind} ref={page}>
            <div className="flex flex-col gap-6">
                {lead}
                <div>
                    {shown.kind === "asking" && shown.notice ? (
                        <NoticeText
                            notice={shown.notice}
                            onAnswer={(detail, text) =>
                                void read(answerDetail(draft, detail, text))
                            }
                            onByHand={() =>
                                onChange({ ...draft, way: "hand", shown: { kind: "asking" } })
                            }
                        />
                    ) : null}
                    <Ask
                        draft={draft}
                        message={message}
                        reading={reading}
                        onChange={onChange}
                        onRead={() => void read(draft)}
                        onCancel={cancel}
                        onCheck={(given) => {
                            if (!message) return
                            const found = inferFromExample(message, given, draft.example)
                            show(afterExample(draft, found, message))
                        }}
                    />
                </div>
            </div>
            <div className="workbench-evidence" aria-busy={reading}>
                {message && shown.kind === "choosing" ? (
                    <Choosing
                        rules={shown.rules}
                        message={message}
                        onChoose={(rule) => show(choose(draft, rule))}
                        onAddWord={
                            shown.via.kind === "hand" ? () => show(addWord(draft)) : undefined
                        }
                    />
                ) : null}
                {message && shown.kind === "chosen" ? (
                    <Chosen
                        rule={shown.rule}
                        unseen={shown.unseen}
                        message={message}
                        context={context}
                        onEdit={(rule) => onChange(edited(draft, rule))}
                    />
                ) : null}
                {aside ? <div className="mt-6">{aside}</div> : null}
            </div>
        </div>
    )
}
