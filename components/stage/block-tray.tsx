import { ChoiceButton } from "@/components/ui/choice-button"
import type { BlockSpec } from "@/engine/lab"

export function BlockTray({
    blocks,
    chosen,
    onToggle,
    label = "Ways to scramble"
}: {
    blocks: readonly BlockSpec[]
    chosen: readonly string[]
    onToggle: (id: string) => void
    label?: string
}) {
    return (
        <fieldset className="choice-grid">
            <legend className="sr-only">{label}</legend>
            {blocks.map((block) => (
                <ChoiceButton
                    key={block.id}
                    aria-pressed={chosen.includes(block.id)}
                    description={block.summary}
                    onClick={() => onToggle(block.id)}
                >
                    {block.name}
                </ChoiceButton>
            ))}
        </fieldset>
    )
}
