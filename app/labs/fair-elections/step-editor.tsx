import { Button } from "@/components/ui/button"
import { type DetailKey, type Draft, newPart } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { Select } from "./fields"
import { stepsResult } from "./invent"
import { PartEditor } from "./part-editor"
import { editor } from "./script"
import { VotingSteps } from "./voting-steps"

const missingSteps: Partial<Record<DetailKey, string>> = editor.missing

function Status({ draft }: { draft: Draft }) {
    if (draft.parts.length === 0) return null
    const made = stepsResult(draft)
    if (made.kind === "valid") {
        return (
            <div className="paper-slip">
                <h3 className="mb-2 font-semibold">{editor.preview}</h3>
                <VotingSteps rule={made.rule} election={dinner} />
            </div>
        )
    }
    if (made.kind === "invalid" && made.detail === "points") return null
    return (
        <p className="text-(length:--text-body)">
            {made.kind === "invalid"
                ? (made.detail && missingSteps[made.detail]) || editor.invalid(made.reason)
                : editor.extra}
        </p>
    )
}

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
                        {fallback ? editor.fallback : editor.firstMove}
                    </p>
                    <div className="choice-grid">
                        {editor.choices.map((option) => (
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
            {first ? (
                <Select
                    label={editor.tie}
                    value={draft.tieBreak}
                    options={editor.tieOptions}
                    onChange={(tieBreak) => onChange({ ...draft, tieBreak })}
                />
            ) : null}
            <Status draft={draft} />
        </div>
    )
}
