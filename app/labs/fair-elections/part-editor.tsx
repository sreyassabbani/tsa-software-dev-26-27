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
                Pick the place the fewest friends put at the bottom of their lists.
            </p>
        )
    }
    if (part.kind === "one-on-one") {
        return (
            <>
                <p className="text-(length:--text-body)">
                    For each pair of places, count how many friends put each one higher. The place
                    more friends put higher wins that comparison.
                </p>
                <Select
                    label="What does it take to win?"
                    value={part.need}
                    options={[
                        ["most", "Wins the most comparisons"],
                        ["all", "Beats every other place"]
                    ]}
                    onChange={(need) => onChange({ ...part, need })}
                />
            </>
        )
    }
    return (
        <>
            <Select
                label="Which place do we cross out each time?"
                value={part.remove}
                options={[
                    ["fewest-first", "Place the fewest friends put first"],
                    ["most-last", "Place the most friends put last"],
                    ["fewest-points", "Place with the fewest points"],
                    ["loses-one-on-one", "Less preferred of the two with fewest first choices"]
                ]}
                onChange={(remove) => onChange({ ...part, remove })}
            />
            {part.remove === "loses-one-on-one" ? (
                <p className="text-(length:--text-body)">
                    Take the two places with the fewest first choices. Cross out the one fewer
                    friends prefer.
                </p>
            ) : null}
            {part.remove === "fewest-points" ? (
                <Places points={part.points} onChange={(points) => onChange({ ...part, points })} />
            ) : null}
            <Select
                label="When do we stop crossing out places?"
                value={part.until}
                options={[
                    ["majority", "One place gets more than half of the first choices"],
                    ["one-left", "One place is left"]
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
