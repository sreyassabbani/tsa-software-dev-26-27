import { Glyph, type GlyphState } from "@/components/stage/glyph"
import { type FlipEvidence, parseBits, type QrRule, traceWord, type Word4 } from "@/labs/torn-qr"

/**
 * Bits with their positions underneath, so "bit 5" can be found on a narrow
 * screen even when a long strip wraps. Added bits also carry a "+", so the
 * legend holds without color.
 */
function NumberedBits({
    text,
    stateAt,
    isAdded,
    label
}: {
    text: string
    stateAt: (index: number) => GlyphState
    isAdded: (index: number) => boolean
    label: string
}) {
    return (
        <span role="img" aria-label={label} className="flex flex-wrap gap-x-1 gap-y-2">
            {[...text].map((char, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a bit's position is its identity
                <span key={index} className="flex flex-col items-center gap-0.5">
                    <Glyph char={char} size="sm" state={stateAt(index)} />
                    <span
                        aria-hidden
                        className="font-mono text-[10px] text-ink-soft leading-none tabular-nums"
                    >
                        {index + 1}
                        {isAdded(index) ? "+" : ""}
                    </span>
                </span>
            ))}
        </span>
    )
}

/** Visual bit-flip comparison: what was sent, and what arrived, with the flipped bit marked. */
export function BitFlipView({ evidence, rule }: { evidence: FlipEvidence; rule: QrRule }) {
    const trace = traceWord(parseBits(evidence.input) as unknown as Word4, rule)
    const isAdded = (i: number) => trace[i]?.added === true
    const added = (i: number): GlyphState => (isAdded(i) ? "active" : "idle")
    const flipped = new Set(evidence.flippedIndices)
    const numbers = evidence.flippedIndices.map((i) => i + 1).join(" and ")
    const noun = evidence.flippedIndices.length === 1 ? "bit" : "bits"
    return (
        <div className="paper-slip flex flex-col gap-3">
            <div className="flex flex-col gap-1">
                <p className="font-mono text-ink-soft text-[length:var(--text-label)] uppercase tracking-wider">
                    Sent for {evidence.input}
                </p>
                <NumberedBits
                    text={evidence.sent}
                    label={`Sent bits ${evidence.sent}`}
                    stateAt={added}
                    isAdded={isAdded}
                />
            </div>
            <div className="flex flex-col gap-1">
                <p className="font-mono text-fail text-[length:var(--text-label)] uppercase tracking-wider">
                    ✗ Arrived with {noun} {numbers} flipped
                </p>
                <NumberedBits
                    text={evidence.corrupted}
                    label={`Bits that arrived ${evidence.corrupted}, with ${noun} ${numbers} flipped`}
                    stateAt={(i) => (flipped.has(i) ? "fail" : added(i))}
                    isAdded={isAdded}
                />
            </div>
            <p className="font-mono text-ink-soft text-[length:var(--text-label)]">
                Plain: your message · Blue, number marked +: added bits · Red ✗: flipped
            </p>
        </div>
    )
}
