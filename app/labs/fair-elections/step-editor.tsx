import { Button } from "@/components/ui/button"
import { type Draft, describeVotingRule, draftOptions, newPart } from "@/labs/fair-elections"
import { Select } from "./fields"
import { stepsResult } from "./invent"
import { PartEditor } from "./part-editor"
import { RuleLines } from "./readings"

function Status({ draft }: { draft: Draft }) {
    if (draft.parts.length === 0) return null
    const made = stepsResult(draft)
    if (made.kind === "valid") {
        return (
            <div className="paper-slip">
                <h3 className="mb-2 font-semibold">Here’s how your count works</h3>
                <RuleLines lines={describeVotingRule(made.rule)} />
            </div>
        )
    }
    return (
        <p className="text-(length:--text-body)">
            {made.kind === "invalid"
                ? made.reason
                : "A second part is only used when nobody wins every matchup. Remove it."}
        </p>
    )
}

// Keep complete last-place counts readable in older drafts, but only offer incomplete pieces.
const authoringOptions = draftOptions.filter(({ kind }) => kind !== "last-places")

/** The learner's own procedure, built from raw pieces. It works with no network. */
export function StepEditor({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
    const [first] = draft.parts
    const fallback = first?.kind === "one-on-one" && first.need === "all"
    const canAdd = draft.parts.length === 0 || (fallback && draft.parts.length === 1)
    return (
        <div className="flex flex-col gap-3">
            {draft.parts.map((part, index) => (
                <PartEditor
                    // biome-ignore lint/suspicious/noArrayIndexKey: a part is its place in the procedure
                    key={index}
                    part={part}
                    onChange={(next) =>
                        onChange({ ...draft, parts: draft.parts.with(index, next) })
                    }
                    onRemove={() =>
                        onChange({ ...draft, parts: draft.parts.filter((_, i) => i !== index) })
                    }
                />
            ))}
            {canAdd ? (
                <div className="flex flex-col gap-2">
                    <p className="font-semibold text-(length:--text-mono-data)">
                        {fallback ? "If nobody wins them all, use:" : "Start with one part:"}
                    </p>
                    <div className="choice-grid">
                        {authoringOptions.map((option) => (
                            <Button
                                key={option.kind}
                                tone="quiet"
                                onClick={() =>
                                    onChange({
                                        ...draft,
                                        parts: [...draft.parts, newPart(option.kind)]
                                    })
                                }
                            >
                                {option.label}
                            </Button>
                        ))}
                    </div>
                </div>
            ) : null}
            <Select
                label="If candidates come out even"
                value={draft.tieBreak}
                options={[
                    ["alphabetical", "Earlier in the alphabet wins"],
                    ["fewest-last", "Fewer last places, then A–Z"],
                    ["draw", "Random draw (same each time)"]
                ]}
                onChange={(tieBreak) => onChange({ ...draft, tieBreak })}
            />
            <Status draft={draft} />
        </div>
    )
}
