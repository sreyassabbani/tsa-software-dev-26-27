import { Button } from "@/components/ui/button"
import { createTreatmentRule, type TreatmentRule } from "@/labs/treatment-comparison"

export type TreatmentDraft = {
    separate: "" | "together" | "separate"
    order: "" | TreatmentRule["order"]
    positions: readonly number[]
}
export const emptyDraft: TreatmentDraft = { separate: "", order: "", positions: [] }

export function HandEditor({
    draft,
    onEdit,
    onSubmit
}: {
    draft: TreatmentDraft
    onEdit: (draft: TreatmentDraft) => void
    onSubmit: (rule: TreatmentRule) => void
}) {
    const made = createTreatmentRule({
        separate: draft.separate === "" ? undefined : draft.separate === "separate",
        order: draft.order,
        positions: draft.positions
    })
    const style = "min-h-11 rounded-tile border-2 border-rule bg-white px-2"
    return (
        <div className="grid gap-4">
            <label className="grid gap-1">
                Starting categories
                <select
                    className={style}
                    value={draft.separate}
                    onChange={(e) =>
                        onEdit({ ...draft, separate: e.target.value as TreatmentDraft["separate"] })
                    }
                >
                    <option value="">Choose</option>
                    <option value="together">Keep together</option>
                    <option value="separate">Separate by category</option>
                </select>
            </label>
            <label className="grid gap-1">
                Order each list
                <select
                    className={style}
                    value={draft.order}
                    onChange={(e) =>
                        onEdit({ ...draft, order: e.target.value as TreatmentDraft["order"] })
                    }
                >
                    <option value="">Choose</option>
                    <option value="arrival">Arrival</option>
                    <option value="reverse">Reverse arrival</option>
                    <option value="id">Person ID</option>
                    <option value="category">Starting category</option>
                    <option value="shuffle">Shuffle</option>
                </select>
            </label>
            <fieldset>
                <legend>Positions for new treatment</legend>
                <div className="flex flex-wrap gap-2">
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                        <Button
                            key={i}
                            type="button"
                            tone={draft.positions.includes(i) ? "primary" : "quiet"}
                            aria-pressed={draft.positions.includes(i)}
                            onClick={() =>
                                onEdit({
                                    ...draft,
                                    positions: draft.positions.includes(i)
                                        ? draft.positions.filter((n) => n !== i)
                                        : [...draft.positions, i].sort((a, b) => a - b)
                                })
                            }
                        >
                            {i + 1}
                        </Button>
                    ))}
                </div>
            </fieldset>
            <Button
                type="button"
                disabled={made.kind !== "valid"}
                onClick={() => {
                    if (made.kind === "valid") onSubmit(made.rule)
                }}
            >
                Try these steps
            </Button>
        </div>
    )
}
