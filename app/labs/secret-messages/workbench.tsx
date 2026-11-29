import { useMemo } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { BlockTray } from "@/components/stage/block-tray"
import { Kicker, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { blocks, createInvention, type Message } from "@/labs/secret-messages"
import { type DraftStep, formatCipherPreview, newStep, type StepKind, toCipherStep } from "./draft"
import { nextUnusedPad } from "./pad-history"
import { StepEditor } from "./step-editor"

const PREVIEW_CHARS = 120

/**
 * Where the learner invents. Their cipher is at the top, the real message
 * re-encrypts live in the middle, and the blocks sit under the thumb.
 */
export function Workbench({
    message,
    steps,
    era,
    knows,
    usedPadKeys,
    onChange,
    onSend
}: {
    message: Message
    steps: readonly DraftStep[]
    era: string
    /** What the adversary can do in this era: "letter counting". */
    knows: string
    usedPadKeys: readonly string[]
    onChange: (steps: readonly DraftStep[]) => void
    onSend: () => void
}) {
    const result = useMemo(
        () =>
            steps.length === 0
                ? undefined
                : createInvention(message, steps.map(toCipherStep), { usedPadKeys }),
        [message, steps, usedPadKeys]
    )
    const preview =
        result?.kind === "valid"
            ? formatCipherPreview(message.text, result.invention.ciphertext)
            : message.text

    const syncPadLengths = (candidateSteps: readonly DraftStep[]): readonly DraftStep[] => {
        let len = message.letters.length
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
            message.letters.length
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
        steps.length === 0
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
        <Screen dock={dock}>
            <section aria-labelledby="cipher" className="mt-2">
                <Kicker id="cipher">Your cipher</Kicker>
                {steps.length === 0 ? (
                    <p className="mt-3 rounded-tile border border-rule border-dashed px-4 py-5 text-center text-ink-soft">
                        Nothing yet. Your message goes out exactly as written.
                    </p>
                ) : (
                    <ol className="mt-3 flex flex-col gap-3">
                        {steps.map((step, index) => (
                            <li key={step.kind} className="rounded-tile border border-rule p-3">
                                <p className="mb-2 font-medium text-[15px]">
                                    <span className="mr-2 font-mono text-ink-soft text-xs">
                                        {index + 1}
                                    </span>
                                    {blocks.find((block) => block.id === step.kind)?.name}
                                </p>
                                <StepEditor
                                    step={step}
                                    usedPadKeys={usedPadKeys}
                                    onChange={(next) => update(index, next)}
                                />
                            </li>
                        ))}
                    </ol>
                )}
            </section>

            <section aria-labelledby="preview" className="mt-6">
                <Kicker id="preview">What gets sent</Kicker>
                <p className="mt-2 break-words font-mono text-[15px] uppercase leading-relaxed">
                    {preview.slice(0, PREVIEW_CHARS)}
                    <span className="text-ink-soft">
                        {result?.kind === "valid" && result.invention.ciphertext.includes(" ")
                            ? `… ${result.invention.ciphertext.split(" ").length} symbols in all`
                            : `… ${
                                  result?.kind === "valid"
                                      ? result.invention.ciphertext.length
                                      : message.letters.length
                              } letters in all`}
                    </span>
                </p>
            </section>

            <div className="mt-6 mb-2">
                <AdversaryLine era={era} line="Send it. I'll try to read it." knows={knows} />
            </div>
        </Screen>
    )
}
