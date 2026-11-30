import { useState } from "react"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    decodeWord,
    encodeWord,
    flipBits,
    formatBits,
    type QrInvention,
    qrCode,
    type Word4
} from "@/labs/torn-qr"

const WORDS: readonly Word4[] = [
    [1, 0, 1, 0],
    [0, 1, 1, 0],
    [1, 1, 0, 1],
    [0, 0, 1, 1]
]

/** Scribble on the learner's own bits: tap squares to damage them and see what still reads. */
export function QrLife({
    invention,
    onDone,
    onRetry
}: {
    invention: QrInvention
    onDone: () => void
    onRetry: () => void
}) {
    const [damaged, setDamaged] = useState<ReadonlySet<string>>(() => new Set(["0-2", "2-1"]))

    const toggleCell = (row: number, col: number) => {
        const key = `${row}-${col}`
        const next = new Set(damaged)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        setDamaged(next)
    }

    const rows = WORDS.map((word, rowIndex) => {
        const sent = encodeWord(word, invention.rule)
        const flipped = sent.flatMap((_, col) => (damaged.has(`${rowIndex}-${col}`) ? [col] : []))
        const received = flipBits(sent, flipped)
        const decoded = decodeWord(received, invention.codebook)
        const exact = decoded.kind === "decoded" && formatBits(decoded.word) === formatBits(word)
        return { label: formatBits(word), received, flipped, exact }
    })

    const misread = rows.filter((row) => !row.exact).length
    const squares = damaged.size === 1 ? "1 square" : `${damaged.size} squares`

    return (
        <Screen
            top={<LabTopBar title="Torn QR Codes" detail="Real world" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onDone}>
                        Done
                    </Button>
                    <Button tone="bare" width="full" onClick={onRetry}>
                        Try another rule
                    </Button>
                </div>
            }
        >
            <Kicker>Where it runs today</Kicker>
            <h2 className="editorial-sub mt-2">Scribble on it</h2>
            <p className="mt-3 text-[length:var(--text-body)] text-ink-soft leading-relaxed">
                Each row is a sample 4-bit message (not real QR data), sent your way. Tap squares to
                flip them. Real QR codes use a method by Reed and Solomon (1960), and can still scan
                with up to 30% of the code damaged.
            </p>

            <div className="paper-slip mt-5 flex flex-col gap-4">
                {rows.map(({ label, received, flipped, exact }, rowIndex) => (
                    <div key={label} className="flex flex-col gap-2">
                        <p className="flex justify-between gap-2 font-mono text-[length:var(--text-label)]">
                            <span className="text-ink-soft">Message {label}</span>
                            <span className={exact ? "text-pass" : "text-fail"}>
                                {exact ? "✓ reads right" : "✗ misread"}
                            </span>
                        </p>
                        <div className="flex flex-wrap gap-1">
                            {received.map((bit, col) => {
                                const hit = flipped.includes(col)
                                return (
                                    <button
                                        // biome-ignore lint/suspicious/noArrayIndexKey: a bit's position is its identity
                                        key={col}
                                        type="button"
                                        aria-label={`Message ${label} bit ${col + 1}${hit ? " scribbled" : ""}`}
                                        aria-pressed={hit}
                                        onClick={() => toggleCell(rowIndex, col)}
                                        className={`h-11 w-9 rounded-sm border font-mono text-[length:var(--text-label)] ${
                                            hit
                                                ? "border-accent bg-accent text-paper"
                                                : bit === 1
                                                  ? "border-ink bg-ink text-paper"
                                                  : "border-rule bg-paper text-ink"
                                        }`}
                                    >
                                        {bit}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <p
                className={`mt-4 font-mono text-[length:var(--text-mono-data)] ${misread === 0 ? "text-pass" : "text-fail"}`}
            >
                {misread === 0
                    ? `✓ All ${rows.length} rows read right, with ${squares} flipped.`
                    : `✗ ${misread} of ${rows.length} rows read wrong, with ${squares} flipped.`}
            </p>

            <p className="mt-4 font-mono text-ink-soft text-[length:var(--text-label)]">
                Source: {qrCode.label}
            </p>
        </Screen>
    )
}
