/** The learner's rule at work on the opening of their real message. */
import { GlyphRow } from "@/components/stage/glyph"
import type { FriendCheck } from "@/labs/secret-messages"
import { friendEvidence } from "@/labs/secret-messages"
import { symbolsOf } from "./rule-view"

const shown = 16
const lead = 6

export function Trace({ label, output }: { label: string; output: string }) {
    const symbols = symbolsOf(output).slice(0, shown)
    return <GlyphRow size="sm" tokens={symbols} label={`${label}: ${symbols.join(" ")}`} />
}

/** Where the friend gets stuck, among the letters around that place. */
export function Stuck({
    friend,
    before,
    after
}: {
    friend: Extract<FriendCheck, { kind: "ambiguous" }>
    /** The text the failing step receives, and what it writes. */
    before: string
    after: string
}) {
    const start = Math.max(0, friend.position - lead)
    const place = friend.position - start
    const row = (text: string) => symbolsOf(text).slice(start, start + shown)
    return (
        <div className="stuck">
            <p className="text-ink-soft text-[length:var(--text-label)]">Before this step</p>
            <GlyphRow
                size="sm"
                tokens={row(before)}
                stateAt={(_, i) => (i === place ? "active" : "idle")}
                label={`Before this step: ${row(before).join(" ")}`}
            />
            <p className="mt-2 text-ink-soft text-[length:var(--text-label)]">
                What your friend gets
            </p>
            <GlyphRow
                size="sm"
                tokens={row(after)}
                stateAt={(_, i) => (i === place ? "fail" : "idle")}
                label={`What your friend gets: ${row(after).join(" ")}`}
            />
            <p className="mt-2 text-fail text-sm">✗ {friendEvidence(friend)}</p>
        </div>
    )
}
