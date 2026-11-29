import { useMemo, useState } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { BlockTray } from "@/components/stage/block-tray"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    blocks,
    createInvention,
    createMessage,
    type Message,
    measure,
    minimumLetters
} from "@/labs/secret-messages"
import {
    type DraftStep,
    formatCipherPreview,
    newStep,
    type StepKind,
    toCipherStep
} from "./draft"
import { nextUnusedPad } from "./pad-history"
import { StepEditor } from "./step-editor"

const PREVIEW_CHARS = 120

/**
 * Where the learner invents. Their cipher is at the top, the real message
 * re-encrypts live in the middle, and the blocks sit under the thumb.
 */
export function Workbench({
    defaultMessage,
    messageText,
    steps,
    era,
    knows,
    usedPadKeys,
    onMessageTextChange,
    onChange,
    onSend
}: {
    defaultMessage: Message
    messageText: string
    steps: readonly DraftStep[]
    era: string
    /** What the adversary can do in this era: "letter counting". */
    knows: string
    usedPadKeys: readonly string[]
    onMessageTextChange: (text: string) => void
    onChange: (steps: readonly DraftStep[]) => void
    onSend: () => void
}) {
    const [editingMessage, setEditingMessage] = useState(
        () => messageText.trim() !== defaultMessage.text.trim()
    )
    const parsed = useMemo(() => createMessage(messageText), [messageText])
    const activeMessage = parsed.kind === "valid" ? parsed.message : undefined
    const letterCount =
        parsed.kind === "valid" ? parsed.message.letters.length : defaultMessage.letters.length

    const result = useMemo(
        () =>
            steps.length === 0 || !activeMessage
                ? undefined
                : createInvention(activeMessage, steps.map(toCipherStep), { usedPadKeys }),
        [activeMessage, steps, usedPadKeys]
    )
    const preview =
        result?.kind === "valid" && activeMessage
            ? formatCipherPreview(activeMessage.text, result.invention.ciphertext)
            : messageText
    const measurements = result?.kind === "valid" ? measure(result.invention) : []

    const syncPadLengths = (candidateSteps: readonly DraftStep[]): readonly DraftStep[] => {
        let len = letterCount
        return candidateSteps.map((step) => {
            if (step.kind === "one-time-pad" && step.key.length !== len) {
                return { kind: "one-time-pad", key: nextUnusedPad(len, usedPadKeys) }
            }
            if (step.kind === "decoys") {
                len += Math.floor(len / step.every)
            }
            return step
        })
    }

    const toggle = (id: string) => {
        const kind = id as StepKind
        if (steps.some((step) => step.kind === kind)) {
            onChange(syncPadLengths(steps.filter((step) => step.kind !== kind)))
            return
        }
        const padBaseLength = steps.reduce(
            (len, step) => (step.kind === "decoys" ? len + Math.floor(len / step.every) : len),
            letterCount
        )
        const created =
            kind === "one-time-pad"
                ? ({
                      kind,
                      key: nextUnusedPad(padBaseLength, usedPadKeys)
                  } satisfies DraftStep)
                : newStep(kind, padBaseLength)
        const homophonicIndex = steps.findIndex((step) => step.kind === "homophonic")
        const nextSteps =
            kind !== "homophonic" && homophonicIndex !== -1
                ? [...steps.slice(0, homophonicIndex), created, ...steps.slice(homophonicIndex)]
                : [...steps, created]
        onChange(syncPadLengths(nextSteps))
    }
    const update = (index: number, next: DraftStep) =>
        onChange(syncPadLengths(steps.map((step, i) => (i === index ? next : step))))

    const blocker =
        parsed.kind === "too-short"
            ? `Counting needs at least ${parsed.minimum} letters to mean anything. This has ${parsed.count}.`
            : steps.length === 0
              ? "Pick a block below to start."
              : result?.kind === "invalid"
                ? result.reason
                : undefined

    const dock = (
        <>
            <BlockTray blocks={blocks} chosen={steps.map((step) => step.kind)} onToggle={toggle} />
            {blocker ? <p className="mt-2 text-ink-soft text-sm">{blocker}</p> : null}
            <Button width="full" className="mt-3" disabled={blocker !== undefined} onClick={onSend}>
                Send it
            </Button>
        </>
    )

    return (
        <Screen top={<LabTopBar title="Telegram cipher" detail={era} />} dock={dock}>
            <section aria-labelledby="cipher" className="mt-2">
                <Kicker id="cipher">Your cipher</Kicker>
                {steps.length === 0 ? (
                    <p className="mt-3 rounded-tile border border-rule border-dashed px-4 py-5 text-center text-ink-soft">
                        Nothing yet. Your message goes out exactly as written.
                    </p>
                ) : (
                    <ol className="mt-3 flex flex-col gap-3">
                        {steps.map((step, index) => (
                            <li
                                key={`${step.kind}-${index}`}
                                className="rounded-tile border border-rule p-3"
                            >
                                <p className="mb-2 font-medium text-[15px]">
                                    <span className="mr-2 font-mono text-ink-soft text-xs">
                                        {index + 1}
                                    </span>
                                    {blocks.find((block) => block.id === step.kind)?.name}
                                </p>
                                <StepEditor
                                    step={step}
                                    usedPadKeys={usedPadKeys}
                                    messageLength={letterCount}
                                    onChange={(next) => update(index, next)}
                                />
                            </li>
                        ))}
                    </ol>
                )}
            </section>

            <section aria-labelledby="preview" className="mt-6">
                <div className="flex items-center justify-between gap-2">
                    <Kicker id="preview">What gets sent</Kicker>
                    <button
                        type="button"
                        onClick={() => {
                            if (editingMessage) {
                                onMessageTextChange(defaultMessage.text)
                                setEditingMessage(false)
                            } else {
                                setEditingMessage(true)
                            }
                        }}
                        className="min-h-11 px-1 text-ink-soft text-xs underline underline-offset-4 hover:text-ink"
                    >
                        {editingMessage ? "Use 1917 telegram" : "Write your own"}
                    </button>
                </div>
                {editingMessage ? (
                    <div className="mt-2">
                        <textarea
                            rows={3}
                            aria-label="Your message"
                            value={messageText}
                            onChange={(event) => onMessageTextChange(event.target.value)}
                            placeholder={`Write at least ${minimumLetters} letters…`}
                            className="w-full rounded-tile border border-rule bg-paper p-3 font-mono text-sm leading-relaxed outline-none focus:border-accent"
                        />
                        <p className="mt-1 font-mono text-ink-soft text-xs">
                            {parsed.kind === "valid"
                                ? `${parsed.message.letters.length} letters ready`
                                : `${parsed.count} of ${parsed.minimum} letters needed`}
                        </p>
                    </div>
                ) : null}
                <p className="mt-2 break-words font-mono text-[15px] uppercase leading-relaxed">
                    {preview.slice(0, PREVIEW_CHARS)}
                    <span className="text-ink-soft">
                        …{" "}
                        {result?.kind === "valid"
                            ? result.invention.ciphertext.includes(" ")
                                ? `${result.invention.ciphertext.split(" ").length} symbols in all`
                                : `${result.invention.ciphertext.length} letters in all`
                            : parsed.kind === "valid"
                              ? `${parsed.message.letters.length} letters in all`
                              : `${parsed.count} letters`}
                    </span>
                </p>
                {measurements.length > 0 ? (
                    <p className="mt-2 font-mono text-ink-soft text-xs">
                        {measurements.map((m) => `${m.label}: ${m.value} ${m.unit}`).join(" · ")}
                    </p>
                ) : null}
            </section>

            <div className="mt-6 mb-2">
                <AdversaryLine era={era} line="Send it. I'll try to read it." knows={knows} />
            </div>
        </Screen>
    )
}
