import { RuleSteps } from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
import {
    authoringOptions,
    type DetailKey,
    type Draft,
    describeVotingRule,
    newPart
} from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { Select } from "./fields"
import { stepsResult } from "./invent"
import { PartEditor } from "./part-editor"

const missingSteps: Partial<Record<DetailKey, string>> = {
    "tie-break": "Choose what should happen if places tie.",
    "nobody-beats-all": "Choose what to count if no place beats all the others.",
    "how-to-win": "Choose what a place has to do to win.",
    "remove-who": "Choose which place to cross out.",
    "stop-when": "Choose when to stop crossing out places."
}

function Status({ draft }: { draft: Draft }) {
    if (draft.parts.length === 0) return null
    const made = stepsResult(draft)
    if (made.kind === "valid") {
        return (
            <div className="paper-slip">
                <h3 className="mb-2 font-semibold">Here’s how your count works</h3>
                <RuleSteps steps={describeVotingRule(made.rule, dinner)} />
            </div>
        )
    }
    if (made.kind === "invalid" && made.detail === "points") return null
    return (
        <p className="text-(length:--text-body)">
            {made.kind === "invalid"
                ? (made.detail && missingSteps[made.detail]) || made.reason
                : "Remove the second set of steps, or choose to use it when no place beats all the others."}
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
                        {fallback
                            ? "If no place beats all the others, what should we count?"
                            : "Choose what to do with the votes first."}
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
                label="If places tie"
                value={draft.tieBreak}
                options={[
                    ["alphabetical", "Earlier in the alphabet wins"],
                    ["fewest-last", "Fewer last choices, then alphabetical"],
                    ["draw", "Draw once. Keep the draw when replaying."]
                ]}
                onChange={(tieBreak) => onChange({ ...draft, tieBreak })}
            />
            <Status draft={draft} />
        </div>
    )
}
