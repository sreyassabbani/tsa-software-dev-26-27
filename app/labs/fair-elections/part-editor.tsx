import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import type { DraftPart } from "@/labs/fair-elections"
import { Places, Select } from "./fields"
import { editor } from "./script"

function Fields({ part, onChange }: { part: DraftPart; onChange: (part: DraftPart) => void }) {
    if (part.kind === "points") {
        return <Places points={part.points} onChange={(points) => onChange({ ...part, points })} />
    }
    if (part.kind === "last-places") {
        return <p className="text-(length:--text-body)">{editor.countLast}</p>
    }
    if (part.kind === "one-on-one") {
        return (
            <>
                <p className="text-(length:--text-body)">{editor.compare}</p>
                <Select
                    label={editor.win}
                    value={part.need}
                    options={editor.winOptions}
                    onChange={(need) => onChange({ ...part, need })}
                />
            </>
        )
    }
    return (
        <>
            <Select
                label={editor.crossOut}
                value={part.remove}
                options={editor.crossOutOptions}
                onChange={(remove) => onChange({ ...part, remove })}
            />
            {part.remove === "loses-one-on-one" ? (
                <p className="text-(length:--text-body)">{editor.bottomTwo}</p>
            ) : null}
            {part.remove === "fewest-points" ? (
                <Places points={part.points} onChange={(points) => onChange({ ...part, points })} />
            ) : null}
            <Select
                label={editor.stop}
                value={part.until}
                options={editor.stopOptions}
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
    const title = editor.options.find((option) => option.kind === part.kind)?.label
    return (
        <section aria-label={title} className="paper-slip flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{title}</h3>
                <Button tone="bare" onClick={onRemove}>
                    {editor.remove}
                </Button>
            </div>
            <Fields part={part} onChange={onChange} />
        </section>
    )
}
