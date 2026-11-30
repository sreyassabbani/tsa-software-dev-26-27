import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { type DraftPart, draftOptions } from "@/labs/fair-elections"
import { Places, Select } from "./fields"

function Fields({ part, onChange }: { part: DraftPart; onChange: (part: DraftPart) => void }) {
    if (part.kind === "points") {
        return <Places points={part.points} onChange={(points) => onChange({ ...part, points })} />
    }
    if (part.kind === "last-places") {
        return (
            <p className="text-(length:--text-body)">
                Count the ballots that put each candidate last. The fewest wins.
            </p>
        )
    }
    if (part.kind === "one-on-one") {
        return (
            <>
                <p className="text-(length:--text-body)">
                    Every two candidates are compared: whoever more ballots rank higher wins that
                    matchup.
                </p>
                <Select
                    label="What does it take to win?"
                    value={part.need}
                    options={[
                        ["most", "Most matchups won"],
                        ["all", "All of their matchups won"]
                    ]}
                    onChange={(need) => onChange({ ...part, need })}
                />
            </>
        )
    }
    return (
        <>
            <Select
                label="Who leaves in each round?"
                value={part.remove}
                options={[
                    ["fewest-first", "Name ranked 1st on the fewest ballots"],
                    ["most-last", "Name ranked last on the most ballots"],
                    ["fewest-points", "Name with the fewest points"],
                    ["loses-one-on-one", "Lower-ranked of the two with fewest firsts"]
                ]}
                onChange={(remove) => onChange({ ...part, remove })}
            />
            {part.remove === "loses-one-on-one" ? (
                <p className="text-(length:--text-body)">
                    Find the two names ranked 1st least often. Compare them on each ballot, then
                    remove the one ranked lower on more ballots.
                </p>
            ) : null}
            {part.remove === "fewest-points" ? (
                <Places points={part.points} onChange={(points) => onChange({ ...part, points })} />
            ) : null}
            <Select
                label="When do the rounds stop?"
                value={part.until}
                options={[
                    ["majority", "Over half the 1st places"],
                    ["one-left", "Only one is left"]
                ]}
                onChange={(until) => onChange({ ...part, until })}
            />
        </>
    )
}

export function PartEditor({
    part,
    onChange,
    onRemove
}: {
    part: DraftPart
    onChange: (part: DraftPart) => void
    onRemove: () => void
}): ReactNode {
    const title = draftOptions.find((option) => option.kind === part.kind)?.label
    return (
        <section aria-label={title} className="paper-slip flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{title}</h3>
                <Button tone="bare" onClick={onRemove}>
                    Remove
                </Button>
            </div>
            <Fields part={part} onChange={onChange} />
        </section>
    )
}
