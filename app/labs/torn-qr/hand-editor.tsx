import { CopyPlus, Plus, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import { createQrRule, type QrRule, qrLimits, traceWord } from "@/labs/torn-qr"
import { sampleMessage } from "@/labs/torn-qr/smudge"
import { type Draft, type EditStep, pending } from "./draft"
import { messageCells } from "./read-evidence"
import { hand, opening, writing } from "./script"
import { Strip } from "./strip"

const selectStyle =
    "min-h-11 max-w-full rounded-tile border-2 border-rule bg-white px-2 font-normal"

function SquareStep({
    step,
    index,
    onChange
}: {
    step: Extract<EditStep, { kind: "check-bit" | "new-square" }>
    index: number
    onChange: (step: EditStep) => void
}) {
    return (
        <fieldset className="grid gap-2">
            <legend className="mb-2 font-semibold">{hand.added(index)}</legend>
            <div className="grid gap-1.5">
                <p className="text-sm">{hand.chooseSquares}</p>
                <div className="flex flex-wrap gap-1">
                    {sampleMessage.map((bit, i) => {
                        const selected = step.covers.includes(i)
                        const label = hand.source(i)
                        return (
                            <button
                                type="button"
                                key={label}
                                className="qr-square"
                                data-bit={selected ? 1 : 0}
                                aria-pressed={selected}
                                aria-label={label}
                                onClick={() =>
                                    onChange({
                                        ...step,
                                        kind: "new-square",
                                        covers: selected
                                            ? step.covers.filter((n) => n !== i)
                                            : [...step.covers, i]
                                    })
                                }
                            >
                                <span className="text-xs font-sans">{i + 1}</span>
                                <span>{bit}</span>
                            </button>
                        )
                    })}
                </div>
            </div>
            <label className="flex flex-wrap items-center gap-1.5 text-sm">
                {hand.when}
                <select
                    className={selectStyle}
                    value={step.when}
                    onChange={(event) => {
                        const when = event.target.value
                        onChange({
                            ...step,
                            kind: "new-square",
                            when: when === "odd" || when === "even" ? when : ""
                        })
                    }}
                >
                    <option value="">{hand.choose}</option>
                    <option value="odd">{hand.odd}</option>
                    <option value="even">{hand.even}</option>
                </select>
            </label>
            <p className="text-xs text-ink-soft">{hand.meaning}</p>
        </fieldset>
    )
}

function CopyStep({
    step,
    onChange
}: {
    step: Extract<EditStep, { kind: "repeat" | "resend" | "new-copy" }>
    onChange: (step: EditStep) => void
}) {
    const order =
        step.kind === "new-copy"
            ? step.order
            : step.kind === "repeat"
              ? "each"
              : step.order === "same"
                ? "row"
                : "backwards"
    return (
        <div className="grid gap-2">
            <label className="grid gap-1">
                {hand.order}
                <select
                    className={selectStyle}
                    value={order}
                    onChange={(event) => {
                        const value = event.target.value
                        if (
                            value === "row" ||
                            value === "each" ||
                            value === "backwards" ||
                            value === ""
                        )
                            onChange({ kind: "new-copy", order: value, times: step.times })
                    }}
                >
                    <option value="">{hand.choose}</option>
                    <option value="row">{hand.row}</option>
                    <option value="each">{hand.each}</option>
                    <option value="backwards">{hand.backwards}</option>
                </select>
            </label>
            <label className="flex flex-wrap items-center gap-2">
                {hand.copies}
                <select
                    className={selectStyle}
                    value={step.times}
                    onChange={(event) =>
                        onChange({ kind: "new-copy", order, times: Number(event.target.value) })
                    }
                >
                    <option value={0}>{hand.choose}</option>
                    {[2, 3, 4, 5].map((n) => (
                        <option key={n}>{n}</option>
                    ))}
                </select>
            </label>
        </div>
    )
}

export function HandEditor({
    draft,
    onEdit,
    onSubmit,
    onWords
}: {
    draft: Draft
    onEdit?: (draft: Draft) => void
    onSubmit?: (rule: QrRule) => void
    onWords?: () => void
}) {
    const [focusStep, setFocusStep] = useState<number>()
    const newControl = useRef<HTMLDivElement>(null)
    const { starts, steps } = draft
    useEffect(() => {
        if (focusStep === undefined || !newControl.current) return
        newControl.current.querySelector<HTMLElement>("fieldset button, select")?.focus()
        setFocusStep(undefined)
    }, [focusStep])
    const completed = steps.flatMap((step) => {
        const value = pending(step)
        return value ? [value] : []
    })
    const made = createQrRule({ starts, steps: completed })
    const ready = made.kind === "valid" && completed.length === steps.length ? made.rule : undefined
    const issue =
        steps.length !== completed.length
            ? hand.incomplete
            : made.kind === "invalid"
              ? starts === "empty" && !steps.length
                  ? hand.noSquares
                  : hand.tooMany(qrLimits.bits)
              : undefined
    const setSteps = (next: readonly EditStep[]) => onEdit?.({ starts, steps: next })
    const add = (step: EditStep) => {
        setFocusStep(steps.length)
        setSteps([...steps, step])
    }
    return (
        <>
            <TrailHeading>{hand.title}</TrailHeading>
            {onSubmit ? (
                <>
                    <div className="grid gap-1">
                        <p className="font-semibold text-sm">{opening.sample}</p>
                        <Strip label={opening.sample} cells={messageCells(sampleMessage)} />
                    </div>
                    <label className="flex min-h-11 items-center gap-2 font-semibold">
                        <input
                            type="checkbox"
                            className="size-5 accent-you"
                            checked={starts === "message"}
                            onChange={(event) =>
                                onEdit?.({
                                    ...draft,
                                    starts: event.target.checked ? "message" : "empty"
                                })
                            }
                        />
                        {hand.original}
                    </label>
                    {steps.map((step, index) => {
                        const change = (next: EditStep) =>
                            setSteps(steps.map((old, i) => (i === index ? next : old)))
                        return (
                            <div
                                // biome-ignore lint/suspicious/noArrayIndexKey: authored steps are positional and controlled
                                key={index}
                                ref={index === focusStep ? newControl : undefined}
                                className="relative grid gap-1 border-rule border-t pt-3 pr-12"
                            >
                                {step.kind === "check-bit" || step.kind === "new-square" ? (
                                    <SquareStep step={step} index={index} onChange={change} />
                                ) : step.kind === "repeat" ||
                                  step.kind === "resend" ||
                                  step.kind === "new-copy" ? (
                                    <CopyStep step={step} onChange={change} />
                                ) : (
                                    <p>{hand.describe(step)}</p>
                                )}
                                <Button
                                    type="button"
                                    tone="bare"
                                    className="absolute top-2 right-0 w-11 px-0"
                                    aria-label={hand.remove(index)}
                                    onClick={() => setSteps(steps.filter((_, i) => i !== index))}
                                >
                                    <Trash2 size={17} aria-hidden="true" />
                                </Button>
                            </div>
                        )
                    })}
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            tone="quiet"
                            disabled={steps.length >= qrLimits.steps}
                            onClick={() => add({ kind: "new-square", covers: [], when: "" })}
                        >
                            <Plus size={17} aria-hidden="true" />
                            {hand.add}
                        </Button>
                        <Button
                            type="button"
                            tone="quiet"
                            disabled={steps.length >= qrLimits.steps}
                            onClick={() => add({ kind: "new-copy", order: "", times: 0 })}
                        >
                            <CopyPlus size={17} aria-hidden="true" />
                            {hand.addCopy}
                        </Button>
                    </div>
                    {ready ? (
                        <div className="grid gap-1">
                            <p className="text-sm font-semibold">{hand.preview}</p>
                            <Strip label={hand.preview} cells={traceWord(sampleMessage, ready)} />
                        </div>
                    ) : issue ? (
                        <p aria-live="polite" className="text-sm text-ink-soft">
                            {issue}
                        </p>
                    ) : null}
                    <Button
                        type="button"
                        disabled={!ready}
                        onClick={() => ready && onSubmit(ready)}
                    >
                        {hand.submit}
                    </Button>
                    <Button type="button" tone="quiet" onClick={onWords}>
                        {writing.words}
                    </Button>
                </>
            ) : (
                <p>{starts === "message" ? hand.originalOnly : hand.extraOnly}</p>
            )}
        </>
    )
}
