import { useState } from "react"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    buildCodebook,
    type CodeStep,
    decodeWord,
    encodeWord,
    flipBits,
    formatBits,
    qrCode,
    type Word4
} from "@/labs/torn-qr"

const HAMMING_STEPS: readonly CodeStep[] = [
    { kind: "check-bit", covers: [0, 1, 3] },
    { kind: "check-bit", covers: [0, 2, 3] },
    { kind: "check-bit", covers: [1, 2, 3] }
]
const HAMMING_BOOK = buildCodebook(HAMMING_STEPS)

const ROWS: readonly { readonly label: string; readonly word: Word4 }[] = [
    { label: "Row 1", word: [1, 0, 1, 0] },
    { label: "Row 2", word: [0, 1, 1, 0] },
    { label: "Row 3", word: [1, 1, 0, 1] },
    { label: "Row 4", word: [0, 0, 1, 1] }
]

/** Interactive scribble-on-a-code demo: tap modules to damage them and watch Hamming(7,4) heal each row. */
export function QrLife({ onDone, onRetry }: { onDone: () => void; onRetry: () => void }) {
    const [damaged, setDamaged] = useState<ReadonlySet<string>>(() => new Set(["0-2", "2-5"]))

    const toggleCell = (row: number, col: number) => {
        const key = `${row}-${col}`
        const next = new Set(damaged)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        setDamaged(next)
    }

    const rowStates = ROWS.map((row, rowIndex) => {
        const sent = encodeWord(row.word, HAMMING_STEPS)
        const flipped: number[] = []
        for (let col = 0; col < sent.length; col++) {
            if (damaged.has(`${rowIndex}-${col}`)) flipped.push(col)
        }
        const received = flipBits(sent, flipped)
        const decoded = decodeWord(received, HAMMING_BOOK)
        const exact =
            decoded.kind === "decoded" && formatBits(decoded.word) === formatBits(row.word)
        return { row, sent, received, flipped, exact }
    })

    const allIntact = rowStates.every((r) => r.exact)

    return (
        <Screen
            top={<LabTopBar title="Torn QR Codes" detail="Real world" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onDone}>
                        Done
                    </Button>
                    <Button tone="bare" width="full" onClick={onRetry}>
                        Try another protection rule
                    </Button>
                </div>
            }
        >
            <Kicker>Where it runs today</Kicker>
            <h2 className="mt-3 font-semibold text-[26px] leading-tight tracking-tight">
                Every QR code you’ve ever scanned
            </h2>
            <p className="mt-3 text-[16px] text-ink-soft leading-snug">
                Tap squares below to scribble over this Hamming(7,4) grid. One flipped square per
                row heals automatically. Two in the same row break it — which is why real QR codes
                upgrade to Reed–Solomon codes (1960), recovering up to 30% smudged area.
            </p>

            <div className="mt-5 flex flex-col gap-2">
                {rowStates.map(({ row, received, flipped, exact }, rowIndex) => (
                    <div key={row.label} className="flex items-center justify-between gap-2">
                        <div className="grid grid-cols-7 gap-1">
                            {received.map((bit, col) => {
                                const hit = flipped.includes(col)
                                return (
                                    <button
                                        // biome-ignore lint/suspicious/noArrayIndexKey: fixed 7-bit codeword column
                                        key={col}
                                        type="button"
                                        aria-label={`${row.label} bit ${col + 1}${hit ? " scribbled" : ""}`}
                                        onClick={() => toggleCell(rowIndex, col)}
                                        className={`h-9 w-9 rounded-sm border font-mono text-xs ${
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
                        <span className={`font-mono text-xs ${exact ? "text-pass" : "text-fail"}`}>
                            {exact ? "✓ healed" : "✗ misread"}
                        </span>
                    </div>
                ))}
            </div>

            <p className={`mt-4 font-mono text-sm ${allIntact ? "text-pass" : "text-fail"}`}>
                {allIntact
                    ? `✓ All ${ROWS.length} rows scanned cleanly (${damaged.size} scribbled).`
                    : "✗ Two scribbles in one row broke Hamming(7,4). Real QR codes survive bursts with Reed–Solomon."}
            </p>

            <p className="mt-4 font-mono text-ink-soft text-xs">Source: {qrCode.label}</p>
        </Screen>
    )
}
