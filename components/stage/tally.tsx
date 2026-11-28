import { cn } from "@/lib/utils"

export type TallyEntry = { readonly label: string; readonly count: number }

/**
 * Counted things as bars: letter frequencies, votes per round, bits per letter.
 * Counts are always printed, so the chart never implies more than it measured.
 */
export function Tally({
    entries,
    highlight,
    caption
}: {
    entries: readonly TallyEntry[]
    highlight?: string
    caption?: string
}) {
    const largest = Math.max(1, ...entries.map((entry) => entry.count))
    return (
        <figure className="w-full">
            <ol className="flex flex-col gap-1.5">
                {entries.map((entry, index) => {
                    const isHighlighted = entry.label === highlight
                    return (
                        <li
                            key={entry.label}
                            className="grid grid-cols-[minmax(2ch,auto)_1fr_auto] items-center gap-3 font-mono text-sm"
                        >
                            <span className={isHighlighted ? "text-accent" : undefined}>
                                {entry.label}
                            </span>
                            <span className="h-3 overflow-hidden rounded-sm bg-rule">
                                <span
                                    className={cn(
                                        "block h-full origin-left rounded-sm transition-[width,transform] duration-500 ease-out",
                                        isHighlighted ? "bg-accent" : "bg-ink/45"
                                    )}
                                    style={{
                                        width: `${(entry.count / largest) * 100}%`,
                                        animation: `tally-in 420ms var(--ease-out-soft) ${index * 40}ms both`
                                    }}
                                />
                            </span>
                            <span className="text-right tabular-nums">{entry.count}</span>
                        </li>
                    )
                })}
            </ol>
            {caption ? (
                <figcaption className="mt-2 text-xs opacity-70">{caption}</figcaption>
            ) : null}
        </figure>
    )
}
