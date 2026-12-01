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
    const spots = draft.separate === "separate" ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7]
    const validPositions = draft.positions.filter((i) => spots.includes(i))
    const made = createTreatmentRule({
        separate: draft.separate === "" ? undefined : draft.separate === "separate",
        order: draft.order,
        positions: validPositions
    })
    const style = "min-h-11 rounded-tile border-2 border-rule bg-white px-2"
    return (
        <div className="grid gap-4 rounded-tile border-2 border-rule bg-surface p-3">
            <label className="grid gap-1 text-sm font-semibold">
                Wait-time groups
                <select
                    className={style}
                    value={draft.separate}
                    onChange={(e) => {
                        const separate = e.target.value as TreatmentDraft["separate"]
                        onEdit({
                            ...draft,
                            separate,
                            positions:
                                separate === "separate"
                                    ? draft.positions.filter((n) => n < 4)
                                    : draft.positions
                        })
                    }}
                >
                    <option value="">Choose…</option>
                    <option value="together">Keep everyone in one line</option>
                    <option value="separate">Separate shorter and longer waits</option>
                </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
                How to order each line
                <select
                    className={style}
                    value={draft.order}
                    onChange={(e) =>
                        onEdit({ ...draft, order: e.target.value as TreatmentDraft["order"] })
                    }
                >
                    <option value="">Choose…</option>
                    <option value="arrival">Order they arrived</option>
                    <option value="reverse">Reverse arrival order</option>
                    <option value="id">By name (A–H)</option>
                    <option value="category">By wait group</option>
                    <option value="shuffle">Shuffle at random</option>
                </select>
            </label>
            <fieldset className="grid gap-2">
                <legend className="text-sm font-semibold">
                    {draft.separate === "separate"
                        ? "Pick 2 spots from each wait group for the new treatment"
                        : "Pick 4 spots in the line for the new treatment"}
                </legend>
                <div className="flex flex-wrap gap-2">
                    {spots.map((i) => (
                        <Button
                            key={i}
                            type="button"
                            tone={validPositions.includes(i) ? "primary" : "quiet"}
                            aria-pressed={validPositions.includes(i)}
                            onClick={() =>
                                onEdit({
                                    ...draft,
                                    positions: validPositions.includes(i)
                                        ? validPositions.filter((n) => n !== i)
                                        : [...validPositions, i].sort((a, b) => a - b)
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
