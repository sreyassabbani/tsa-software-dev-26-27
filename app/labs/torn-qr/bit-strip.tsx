import { GlyphRow } from "@/components/stage/glyph"
import { type FlipEvidence, parseBits, type QrRule, traceWord, type Word4 } from "@/labs/torn-qr"

/** Visual bit-flip comparison using the shared GlyphRow primitive. */
export function BitFlipView({ evidence, rule }: { evidence: FlipEvidence; rule: QrRule }) {
    const trace = traceWord(parseBits(evidence.input) as unknown as Word4, rule)
    const added = (i: number) => (trace[i]?.added ? "active" : "idle")
    const flipped = new Set(evidence.flippedIndices)
    return (
        <div className="paper-slip flex flex-col gap-3">
            <div className="flex flex-col gap-1">
                <p className="font-mono text-ink-soft text-[length:var(--text-label)] uppercase tracking-wider">
                    Sent for {evidence.input}
                </p>
                <GlyphRow
                    text={evidence.sent}
                    size="sm"
                    label="Sent bits"
                    stateAt={(_, i) => added(i)}
                />
            </div>
            <div className="flex flex-col gap-1">
                <p className="font-mono text-fail text-[length:var(--text-label)] uppercase tracking-wider">
                    ✗ Arrived with {evidence.flippedIndices.length === 1 ? "bit" : "bits"}{" "}
                    {evidence.flippedIndices.map((i) => `${i + 1}`).join(" and ")} flipped
                </p>
                <GlyphRow
                    text={evidence.corrupted}
                    size="sm"
                    label="Bits that arrived"
                    stateAt={(_, i) => (flipped.has(i) ? "fail" : added(i))}
                />
            </div>
            <p className="font-mono text-ink-soft text-[length:var(--text-label)]">
                Plain: your message · Blue: added bits · Red: flipped
            </p>
        </div>
    )
}
