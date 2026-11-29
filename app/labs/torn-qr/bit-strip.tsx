import { GlyphRow } from "@/components/stage/glyph"
import type { FlipEvidence } from "@/labs/torn-qr"

/** Visual bit-flip comparison using the shared GlyphRow primitive. */
export function BitFlipView({ evidence }: { evidence: FlipEvidence }) {
    const flipped = new Set(evidence.flippedIndices)
    return (
        <div className="flex flex-col gap-3 rounded-tile border border-rule p-4">
            <div className="flex flex-col gap-1">
                <p className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                    Sent ({evidence.input})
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
                    ✗ Corrupted (flipped{" "}
                    {evidence.flippedIndices.map((i) => `#${i + 1}`).join(", ")})
                </p>
                <GlyphRow
                    text={evidence.corrupted}
                    size="sm"
                    label="Corrupted bits"
                    stateAt={(_, i) => (flipped.has(i) ? "fail" : i < 4 ? "idle" : "active")}
                />
            </div>
            <p className="font-mono text-ink-soft text-xs">
                Plain tiles = data bits · Accent = check bits · Red = flipped by noise
            </p>
        </div>
    )
}
