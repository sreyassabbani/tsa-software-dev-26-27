import { cn } from "@/lib/utils"

export type TallyEntry = { readonly label: string; readonly count: number }

/**
 * Counted things as bars: letter frequencies, votes per round, bits per letter.
 * Counts are always printed, so the chart never implies more than it measured.
 */
export function Tally({
    entries,
    highlight,
    caption,
    scaleMax = 1
}: {
    entries: readonly TallyEntry[]
    highlight?: string
    caption?: string
    scaleMax?: number
}) {
    const largest = Math.max(1, scaleMax, ...entries.map((entry) => entry.count))
    return (
        <figure className="w-full">
            {caption ? (
                <figcaption className="mb-2 text-sm text-ink-soft">{caption}</figcaption>
            ) : null}
            <ol className="tally-rows">
                {entries.map((entry, index) => {
                    const isHighlighted = entry.label === highlight
                    return (
                        <li key={entry.label} className="tally-row">
                            <span className={isHighlighted ? "tally-highlight" : undefined}>
                                {entry.label}
                            </span>
                            <span className="tally-track" aria-hidden="true">
                                <span
                                    className={cn(
                                        "block h-full origin-left",
                                        isHighlighted ? "tally-bar-highlight" : "tally-bar"
                                    )}
                                    style={{
                                        width: `${(entry.count / largest) * 100}%`,
                                        animation: `tally-in 420ms var(--ease-out-soft) ${index * 40}ms both`
                                    }}
                                />
                            </span>
                            <span className="text-right tabular-nums">
                                {entry.count.toLocaleString("en-US")}
                            </span>
                        </li>
                    )
                })}
            </ol>
        </figure>
    )
}
