import { useMemo, useState } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { GlyphRow } from "@/components/stage/glyph"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { ChoiceButton } from "@/components/ui/choice-button"
import {
    type Bit,
    blocks,
    type CodeStep,
    createInvention,
    encodeWord,
    formatBits,
    measure,
    type Word4
} from "@/labs/torn-qr"

const DEFAULT_COVERS: readonly (readonly number[])[] = [
    [0, 1, 2, 3],
    [0, 1, 3],
    [0, 2, 3],
    [1, 2, 3]
]

function stepLabel(step: CodeStep): string {
    if (step.kind === "repeat") return `Repeat every bit ${step.times}×`
    if (step.kind === "grid-parity") return "Check rows and columns"
    return `Check bit for bits ${step.covers.map((i) => i + 1).join(", ")}`
}

export function QrWorkbench({
    steps,
    era,
    knows,
    onChange,
    onTest
}: {
    steps: readonly CodeStep[]
    era: string
    knows: string
    onChange: (steps: readonly CodeStep[]) => void
    onTest: () => void
}) {
    const [sample, setSample] = useState<Word4>([1, 0, 1, 1])
    const result = useMemo(() => (steps.length === 0 ? undefined : createInvention(steps)), [steps])
    const encoded = useMemo(
        () => (result?.kind === "valid" ? encodeWord(sample, steps) : sample),
        [result, sample, steps]
    )
    const measurements = result?.kind === "valid" ? measure(result.invention) : []

    const addBlock = (kind: CodeStep["kind"]) => {
        if (kind === "repeat") {
            if (steps.some((s) => s.kind === "repeat")) {
                onChange(steps.filter((s) => s.kind !== "repeat"))
                return
            }
            onChange([...steps, { kind: "repeat", times: 2 }])
            return
        }
        if (kind === "grid-parity") {
            if (steps.some((s) => s.kind === "grid-parity")) {
                onChange(steps.filter((s) => s.kind !== "grid-parity"))
                return
            }
            onChange([...steps, { kind: "grid-parity" }])
            return
        }
        const checkCount = steps.filter((s) => s.kind === "check-bit").length
        const preset = DEFAULT_COVERS[checkCount % DEFAULT_COVERS.length] ?? [0, 1, 2, 3]
        onChange([...steps, { kind: "check-bit", covers: preset }])
    }

    const updateStep = (index: number, next: CodeStep) =>
        onChange(steps.map((s, i) => (i === index ? next : s)))

    const removeStep = (index: number) => onChange(steps.filter((_, i) => i !== index))

    const toggleSampleBit = (index: number) => {
        const next = [...sample] as [Bit, Bit, Bit, Bit]
        next[index] = next[index] === 0 ? 1 : 0
        setSample(next)
    }

    const blocker =
        steps.length === 0
            ? "Pick a way to protect the bits first."
            : result?.kind === "invalid"
              ? result.reason
              : undefined

    const controls = (
        <div className="choice-grid">
            {blocks.map((block) => {
                const active =
                    block.id !== "check-bit" && steps.some((step) => step.kind === block.id)
                return (
                    <ChoiceButton
                        key={block.id}
                        type="button"
                        onClick={() => addBlock(block.id)}
                        aria-pressed={active}
                        description={block.summary}
                    >
                        {block.name}
                    </ChoiceButton>
                )
            })}
        </div>
    )

    const dock = (
        <div className="workbench-actions">
            {blocker ? <output className="text-ink-soft text-sm">{blocker}</output> : null}
            <Button width="full" disabled={blocker !== undefined} onClick={onTest}>
                Test it
            </Button>
        </div>
    )

    return (
        <Screen width="wide" top={<LabTopBar title="Torn QR Codes" detail={era} />} dock={dock}>
            <h1 className="editorial-title">Get 4 bits through a smudge</h1>
            <div className="workbench">
                <section aria-labelledby="qr-scheme">
                    <Kicker id="qr-scheme">How you’ll protect them</Kicker>
                    <div className="mt-3">{controls}</div>
                    {steps.length === 0 ? (
                        <p className="mt-3 border-rule border-y border-dashed px-3 py-5 text-center text-ink-soft text-sm">
                            No protection yet. If one bit flips, the receiver gets a different
                            message and has no idea.
                        </p>
                    ) : (
                        <ol className="index-list mt-3">
                            {steps.map((step, index) => (
                                <li
                                    key={`${step.kind}-${index}`}
                                    className="border-rule border-b py-3"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-medium text-[15px]">
                                            <span className="mr-2 font-mono text-ink-soft text-xs">
                                                {index + 1}
                                            </span>
                                            {stepLabel(step)}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => removeStep(index)}
                                            className="min-h-11 px-2 text-ink-soft text-xs underline underline-offset-4 hover:text-ink"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                    {step.kind === "repeat" ? (
                                        <div className="mt-2 flex gap-2">
                                            {[2, 3, 5].map((times) => (
                                                <button
                                                    key={times}
                                                    type="button"
                                                    onClick={() =>
                                                        updateStep(index, { kind: "repeat", times })
                                                    }
                                                    className={`min-h-11 min-w-11 rounded-tile border px-3 font-mono text-sm ${
                                                        step.times === times
                                                            ? "border-accent bg-accent text-paper"
                                                            : "border-rule"
                                                    }`}
                                                >
                                                    {times}×
                                                </button>
                                            ))}
                                        </div>
                                    ) : step.kind === "check-bit" ? (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {[0, 1, 2, 3].map((bitIndex) => {
                                                const checked = step.covers.includes(bitIndex)
                                                return (
                                                    <button
                                                        key={bitIndex}
                                                        type="button"
                                                        aria-pressed={checked}
                                                        onClick={() => {
                                                            const covers = checked
                                                                ? step.covers.filter(
                                                                      (b) => b !== bitIndex
                                                                  )
                                                                : [...step.covers, bitIndex].sort()
                                                            updateStep(index, {
                                                                kind: "check-bit",
                                                                covers
                                                            })
                                                        }}
                                                        className={`min-h-11 min-w-11 rounded-tile border px-3 font-mono text-sm ${
                                                            checked
                                                                ? "border-accent bg-accent-soft text-accent"
                                                                : "border-rule text-ink-soft"
                                                        }`}
                                                    >
                                                        bit {bitIndex + 1}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    ) : (
                                        <p className="mt-1 text-ink-soft text-xs">
                                            Adds 4 check bits: one per row, one per column.
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                <div className="workbench-evidence">
                    <section aria-labelledby="qr-preview" className="paper-slip mt-6">
                        <Kicker id="qr-preview">Tap a bit to change your message</Kicker>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            {sample.map((bit, index) => (
                                <button
                                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed 4-bit data positions
                                    key={index}
                                    type="button"
                                    aria-label={`Data bit ${index + 1}: ${bit}`}
                                    onClick={() => toggleSampleBit(index)}
                                    className="flex min-h-11 min-w-11 flex-col items-center justify-center rounded-tile border border-rule font-mono text-base hover:bg-paper-deep"
                                >
                                    <span>{bit}</span>
                                    <span className="text-[10px] text-ink-soft">{index + 1}</span>
                                </button>
                            ))}
                            <span className="px-1 font-mono text-ink-soft">→</span>
                            <GlyphRow
                                text={formatBits(encoded)}
                                size="sm"
                                label="What gets sent"
                                stateAt={(_, index) => (index < 4 ? "idle" : "active")}
                            />
                        </div>
                        {measurements.length > 0 ? (
                            <p className="mt-2 font-mono text-ink-soft text-xs">
                                {measurements
                                    .map(
                                        (m) =>
                                            `${m.label}: ${m.value}${m.unit.startsWith("×") ? "" : " "}${m.unit}`
                                    )
                                    .join(" · ")}
                            </p>
                        ) : null}
                    </section>

                    <div className="mt-6 mb-2">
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
