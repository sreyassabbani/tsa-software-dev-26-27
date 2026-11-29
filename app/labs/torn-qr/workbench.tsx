import { useMemo, useState } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { GlyphRow } from "@/components/stage/glyph"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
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
    if (step.kind === "grid-parity") return "2×2 row & column parity"
    return `Check bit over d${step.covers.map((i) => i + 1).join(", d")}`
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
            ? "Add a protection block below to start."
            : result?.kind === "invalid"
              ? result.reason
              : undefined

    const dock = (
        <>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {blocks.map((block) => {
                    const active =
                        block.id !== "check-bit" && steps.some((step) => step.kind === block.id)
                    return (
                        <button
                            key={block.id}
                            type="button"
                            onClick={() => addBlock(block.id)}
                            className={`min-h-11 rounded-tile border px-3 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                                active
                                    ? "border-accent bg-accent-soft text-accent"
                                    : "border-rule bg-paper hover:bg-paper-deep"
                            }`}
                        >
                            <span className="block font-medium">{block.name}</span>
                            <span className="block text-ink-soft text-xs">{block.summary}</span>
                        </button>
                    )
                })}
            </div>
            {blocker ? <p className="mt-2 text-ink-soft text-sm">{blocker}</p> : null}
            <Button width="full" className="mt-3" disabled={blocker !== undefined} onClick={onTest}>
                Flip bits and test
            </Button>
        </>
    )

    return (
        <Screen top={<LabTopBar title="Torn QR Codes" detail={era} />} dock={dock}>
            <section aria-labelledby="qr-scheme" className="mt-2">
                <Kicker id="qr-scheme">Your protection rule</Kicker>
                {steps.length === 0 ? (
                    <p className="mt-3 rounded-tile border border-rule border-dashed px-4 py-5 text-center text-ink-soft">
                        Nothing yet. One flipped bit turns your data into a different message.
                    </p>
                ) : (
                    <ol className="mt-3 flex flex-col gap-3">
                        {steps.map((step, index) => (
                            <li
                                key={`${step.kind}-${index}`}
                                className="rounded-tile border border-rule p-3"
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
                                                    d{bitIndex + 1}
                                                </button>
                                            )
                                        })}
                                    </div>
                                ) : (
                                    <p className="mt-1 text-ink-soft text-xs">
                                        Adds 2 row parity bits and 2 column parity bits around the
                                        2×2 block.
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                )}
            </section>

            <section aria-labelledby="qr-preview" className="mt-6">
                <Kicker id="qr-preview">Sample 4-bit block (tap to toggle)</Kicker>
                <div className="mt-2 flex items-center gap-2">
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
                            <span className="text-[10px] text-ink-soft">d{index + 1}</span>
                        </button>
                    ))}
                    <span className="px-1 font-mono text-ink-soft">→</span>
                    <GlyphRow
                        text={formatBits(encoded)}
                        size="sm"
                        label="Encoded bits"
                        stateAt={(_, index) => (index < 4 ? "idle" : "active")}
                    />
                </div>
                {measurements.length > 0 ? (
                    <p className="mt-2 font-mono text-ink-soft text-xs">
                        {measurements.map((m) => `${m.label}: ${m.value} ${m.unit}`).join(" · ")}
                    </p>
                ) : null}
            </section>

            <div className="mt-6 mb-2">
                <AdversaryLine era={era} line="Send it. I’ll flip every bit I can." knows={knows} />
            </div>
        </Screen>
    )
}
