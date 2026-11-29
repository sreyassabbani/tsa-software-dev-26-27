/**
 * The blank page. The learner's words or hand-written messages become a rule,
 * which the engine reads back. Nothing here names or offers a way to protect bits.
 */
import { useEffect, useRef, useState } from "react"
import { translate } from "@/app/translator/client"
import { AdversaryLine } from "@/components/stage/adversary"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { QrRule, Word4 } from "@/labs/torn-qr"
import { Ask } from "./ask"
import { Choosing } from "./choosing"
import { Chosen } from "./chosen"
import {
    afterTranslation,
    answerDetail,
    askedMessage,
    choose,
    edited,
    type InventDraft,
    removeExample,
    sendBlocker,
    spokenRule,
    writeAnother,
    writeExample
} from "./invent-state"
import { NoticeText } from "./notice"
import { Preview } from "./preview"

export function QrInvent({
    draft,
    lastSent,
    era,
    knows,
    onChange,
    onSend
}: {
    draft: InventDraft
    /** The rule the adversary last saw, so a rewording that changes nothing is noticed. */
    lastSent: QrRule | undefined
    era: string
    knows: string
    onChange: (draft: InventDraft) => void
    onSend: (rule: QrRule) => void
}) {
    const [word, setWord] = useState<Word4>([1, 0, 1, 1])
    const [reading, setReading] = useState(false)
    const request = useRef<AbortController>(undefined)
    const result = useRef<HTMLDivElement>(null)
    // Only a reading the learner just asked for moves the page.
    const reveal = useRef(false)

    useEffect(() => () => request.current?.abort(), [])
    useEffect(() => {
        if (!reveal.current || draft.shown.kind === "asking") return
        reveal.current = false
        const heading = result.current?.querySelector<HTMLElement>("[data-reading]")
        heading?.focus({ preventScroll: true })
        heading?.scrollIntoView({ block: "start" })
    }, [draft.shown])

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
        cancel()
        const controller = new AbortController()
        request.current = controller
        setReading(true)
        onChange(asked)
        const reply = await translate("torn-qr", spokenRule(asked), controller.signal)
        // The learner stopped it, or asked again: this answer is no longer wanted.
        if (request.current !== controller) return
        setReading(false)
        show(afterTranslation(asked, reply))
    }
    const change = (next: InventDraft) => {
        if (next.way !== draft.way) cancel()
        onChange(next)
    }

    const { shown } = draft
    const rule = shown.kind === "chosen" ? shown.rule : undefined
    const byHand = shown.kind !== "asking" && shown.via.kind === "hand"
    const onWrite = byHand && askedMessage(draft) ? () => onChange(writeAnother(draft)) : undefined
    const blocker = sendBlocker(draft, lastSent)

    return (
        <Screen
            width="wide"
            top={<LabTopBar title="Torn QR Codes" detail={era} />}
            dock={
                <div className="workbench-actions">
                    {blocker ? (
                        <output className="text-ink-soft text-[length:var(--text-mono-data)]">
                            {blocker}
                        </output>
                    ) : null}
                    <Button
                        width="full"
                        tone={blocker ? "quiet" : "primary"}
                        disabled={blocker !== undefined}
                        onClick={() => rule && onSend(rule)}
                    >
                        Send it
                    </Button>
                </div>
            }
        >
            <h1 className="editorial-title">
                What will you send so a smudge can’t fool your friend?
            </h1>
            <p className="mt-3 max-w-prose text-[length:var(--text-body)] text-ink-soft leading-relaxed">
                Your message is 4 bits. A bit is a 1 or a 0. A smudge can flip a bit on the way,
                turning a 1 into a 0 or a 0 into a 1. Your friend knows your rule and picks the
                message that best matches what arrives.
            </p>
            <div className="workbench">
                <div>
                    <Ask
                        draft={draft}
                        reading={reading}
                        onChange={change}
                        onRead={() => void read(draft)}
                        onCancel={cancel}
                        onWrite={() => show(writeExample(draft))}
                        onRemove={(message) => onChange(removeExample(draft, message))}
                    />
                    {shown.kind === "asking" && shown.notice ? (
                        <NoticeText
                            notice={shown.notice}
                            onAnswer={(detail, text) =>
                                void read(answerDetail(draft, detail, text))
                            }
                            onByHand={
                                draft.way === "words"
                                    ? () => onChange(writeAnother(draft))
                                    : undefined
                            }
                        />
                    ) : null}
                </div>
                <div className="workbench-evidence" ref={result} aria-busy={reading}>
                    <div className="flex flex-col gap-6">
                        {shown.kind === "choosing" ? (
                            <Choosing
                                rules={shown.rules}
                                word={word}
                                byHand={byHand}
                                onChoose={(picked) => show(choose(draft, picked))}
                                onWrite={onWrite}
                            />
                        ) : null}
                        {shown.kind === "chosen" ? (
                            <Chosen
                                rule={shown.rule}
                                onEdit={(next) => onChange(edited(draft, next))}
                                onWrite={onWrite}
                            />
                        ) : null}
                        <Preview word={word} rule={rule} onChange={setWord} />
                        <AdversaryLine
                            era={era}
                            line="I’ll flip each bit, one at a time, in every message."
                            knows={knows}
                        />
                    </div>
                </div>
            </div>
        </Screen>
    )
}
