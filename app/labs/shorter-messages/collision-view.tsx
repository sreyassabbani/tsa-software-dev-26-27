import type { CodeTable, CompressionEvidence } from "@/labs/shorter-messages"

function SegmentedReading({
    label,
    message,
    table
}: {
    label: string
    message: string
    table: CodeTable
}) {
    const parts = [...message].map((sym, index) => ({
        key: `${sym}-${index}`,
        sym,
        bits: table[sym] ?? "?"
    }))
    return (
        <div className="flex flex-col gap-1.5">
            <span className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                {label}: “{message}”
            </span>
            <div className="flex flex-wrap gap-1">
                {parts.map((part, idx) => (
                    <span
                        key={part.key}
                        className={`inline-flex items-baseline gap-1 rounded-sm border px-2 py-1 font-mono text-xs ${
                            idx % 2 === 0
                                ? "border-accent bg-accent-soft text-accent"
                                : "border-rule bg-paper-deep text-ink"
                        }`}
                    >
                        <strong>{part.sym}</strong>
                        <span>{part.bits}</span>
                    </span>
                ))}
            </div>
        </div>
    )
}

/** Visualizes either a bitstring collision or the gap to Huffman's minimum. */
export function CompressionVisual({
    evidence,
    table
}: {
    evidence: CompressionEvidence
    table: CodeTable
}) {
    if (evidence.kind === "ambiguous") {
        return (
            <div className="flex flex-col gap-3 rounded-tile border border-rule p-4">
                <p className="font-mono text-fail text-xs uppercase tracking-wider">
                    ✗ Same wire signal: {evidence.bits}
                </p>
                <SegmentedReading label="Reading 1" message={evidence.firstMessage} table={table} />
                <SegmentedReading
                    label="Reading 2"
                    message={evidence.secondMessage}
                    table={table}
                />
            </div>
        )
    }

    const max = Math.max(evidence.yourBits, evidence.optimalBits, 1)
    const yourPct = Math.round((evidence.yourBits / max) * 100)
    const optPct = Math.round((evidence.optimalBits / max) * 100)
    return (
        <div className="flex flex-col gap-3 rounded-tile border border-rule p-4 font-mono text-xs">
            <p className="text-ink-soft uppercase tracking-wider">Passage bit count comparison</p>
            <div>
                <div className="flex justify-between">
                    <span>Your code</span>
                    <span>{evidence.yourBits} bits</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full bg-fail" style={{ width: `${yourPct}%` }} />
                </div>
            </div>
            <div>
                <div className="flex justify-between text-pass">
                    <span>✓ Huffman minimum</span>
                    <span>{evidence.optimalBits} bits</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full bg-pass" style={{ width: `${optPct}%` }} />
                </div>
            </div>
        </div>
    )
}
