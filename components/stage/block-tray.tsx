import type { BlockSpec } from "@/engine/lab"
import { cn } from "@/lib/utils"

/**
 * The pieces a learner invents with, in a row the thumb can scroll. Each block
 * is a toggle, so what is on the workbench is always visible from the tray.
 */
export function BlockTray({
    blocks,
    chosen,
    onToggle,
    label = "Blocks"
}: {
    blocks: readonly BlockSpec[]
    chosen: readonly string[]
    onToggle: (id: string) => void
    label?: string
}) {
    return (
        // A fieldset's default min-width is its content, which would stop the row scrolling.
        <fieldset className="-mx-5 m-0 flex min-w-0 snap-x gap-2 overflow-x-auto border-0 px-5 pt-0 pb-1 [scrollbar-width:none]">
            <legend className="sr-only">{label}</legend>
            {blocks.map((block) => {
                const isChosen = chosen.includes(block.id)
                return (
                    <button
                        key={block.id}
                        type="button"
                        aria-pressed={isChosen}
                        onClick={() => onToggle(block.id)}
                        className={cn(
                            "min-h-11 w-44 shrink-0 snap-start rounded-tile border px-3 py-2 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent",
                            isChosen
                                ? "border-accent bg-accent-soft"
                                : "border-rule bg-paper hover:bg-paper-deep"
                        )}
                    >
                        <span className="block font-medium text-[15px]">{block.name}</span>
                        <span className="block text-ink-soft text-xs leading-snug">
                            {block.summary}
                        </span>
                    </button>
                )
            })}
        </fieldset>
    )
}
