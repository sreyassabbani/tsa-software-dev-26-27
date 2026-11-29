import { GlyphRow } from "@/components/stage/glyph"
import type { FlipEvidence } from "@/labs/torn-qr"

/** Visual bit-flip comparison using the shared GlyphRow primitive. */
export function BitFlipView({ evidence }: { evidence: FlipEvidence }) {
    const flipped = new Set(evidence.flippedIndices)
    return (
        <div className="paper-slip flex flex-col gap-3">
            <div className="flex flex-col gap-1">
                <p className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                    Sent for {evidence.input}
                </p>
                <GlyphRow
                    text={evidence.sent}
                    size="sm"
                    label="Sent bits"
                    stateAt={(_, i) => (i < 4 ? "idle" : "active")}
                />
            </div>
            <div className="flex flex-col gap-1">
                <p className="font-mono text-fail text-xs uppercase tracking-wider">
                    ✗ Arrived with bit{" "}
                    {evidence.flippedIndices.map((i) => `${i + 1}`).join(" and ")} flipped
                </p>
                <GlyphRow
                    text={evidence.corrupted}
                    size="sm"
                    label="Bits that arrived"
                    stateAt={(_, i) => (flipped.has(i) ? "fail" : i < 4 ? "idle" : "active")}
                />
            </div>
            <p className="font-mono text-ink-soft text-xs">
                Plain: your message · Blue: added bits · Red: flipped
            </p>
        </div>
    )
}
