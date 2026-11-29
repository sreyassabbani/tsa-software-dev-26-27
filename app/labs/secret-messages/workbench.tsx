import { useMemo } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { createMessage } from "@/labs/secret-messages"
import { Invent } from "./invent"
import { type InventDraft, type Sent, sendBlocker } from "./invent-state"
import { MessageSlip } from "./message-slip"

/** Where the learner invents, and the one way to send it. */
export function Workbench({
    messageText,
    draft,
    era,
    knows,
    usedPadKeys,
    last,
    onMessageTextChange,
    onChange,
    onSend
}: {
    messageText: string
    draft: InventDraft
    era: string
    /** What the adversary can do in this era: "counting letters". */
    knows: string
    usedPadKeys: readonly string[]
    last: Sent | undefined
    onMessageTextChange: (text: string) => void
    onChange: (draft: InventDraft) => void
    onSend: () => void
}) {
    const parsed = useMemo(() => createMessage(messageText), [messageText])
    const blocker = sendBlocker(draft, parsed, { used: usedPadKeys, last })

    const dock = (
        <div className="workbench-actions">
            {blocker ? <output className="text-ink-soft text-sm">{blocker}</output> : null}
            <Button width="full" disabled={blocker !== undefined} onClick={onSend}>
                Send it
            </Button>
        </div>
    )

    return (
        <Screen width="wide" top={<LabTopBar title="Telegram" detail={era} />} dock={dock}>
            <h1 className="editorial-title">How will you scramble it?</h1>
            <p className="mt-3 text-[17px] text-ink-soft leading-snug">
                Your friend has to read this message. Anyone else might see it too.
            </p>
            <Invent
                draft={draft}
                parsed={parsed}
                used={usedPadKeys}
                onChange={onChange}
                lead={
                    <MessageSlip
                        text={messageText}
                        parsed={parsed}
                        onChange={onMessageTextChange}
                    />
                }
                aside={
                    <AdversaryLine
                        era={era}
                        knows={knows}
                        line={
                            last
                                ? `Last time, ${last.attack.toLowerCase()} read your message.`
                                : "Send it. I’ll try to read it."
                        }
                    />
                }
            />
        </Screen>
    )
}
