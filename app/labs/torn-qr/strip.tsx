import { type PointerEvent, useRef } from "react"
import type { SentBit } from "@/labs/torn-qr"
import { run } from "./script"
import "./strip.css"

export function Strip({
    label,
    cells,
    scratches = [],
    onToggle,
    card = false
}: {
    label: string
    cells: readonly (SentBit | undefined)[]
    scratches?: readonly number[]
    onToggle?: (index: number) => void
    card?: boolean
}) {
    const gesture = useRef<{ id: number; seen: Set<number> } | null>(null)

    const brush = (event: PointerEvent<HTMLFieldSetElement>) => {
        const current = gesture.current
        if (!current || event.pointerId !== current.id) return
        const element = document.elementFromPoint(event.clientX, event.clientY)?.closest("button")
        const spot = element?.dataset.square
        if (!element || spot === undefined || !event.currentTarget.contains(element)) return
        const index = Number(spot)
        if (current.seen.has(index)) return
        current.seen.add(index)
        onToggle?.(index)
    }

    return (
        <fieldset
            aria-label={label}
            className="qr-strip"
            data-interactive={!!onToggle}
            data-cards={card}
            onPointerDown={(event) => {
                if (!onToggle || !event.isPrimary || event.button !== 0) return
                if (!(event.target instanceof Element) || !event.target.closest("button")) return
                gesture.current = { id: event.pointerId, seen: new Set() }
                event.currentTarget.setPointerCapture(event.pointerId)
                brush(event)
            }}
            onPointerMove={brush}
            onLostPointerCapture={() => {
                gesture.current = null
            }}
        >
            {cells.map((cell, index) => {
                const scratched = scratches.includes(index)
                const props = {
                    className: "qr-square",
                    "data-square": index,
                    "data-bit": cell?.bit,
                    "data-extra": cell?.added || undefined,
                    "data-smudged": scratched || undefined
                }
                const text = cell ? run.tile(index, cell.bit) : run.empty(index)
                return (
                    // biome-ignore lint/suspicious/noArrayIndexKey: positions are the squares' identity
                    <span className="qr-slot" key={index}>
                        {onToggle && cell ? (
                            <button
                                type="button"
                                {...props}
                                aria-label={text}
                                aria-pressed={scratched}
                                onClick={(event) => {
                                    // Pointer gestures already flip on contact. Key and AT clicks have no detail.
                                    if (event.detail === 0) onToggle(index)
                                }}
                            >
                                <span aria-hidden="true">{cell.bit}</span>
                            </button>
                        ) : (
                            <span {...props}>
                                <span aria-hidden="true">{cell?.bit ?? "·"}</span>
                                <span className="sr-only">
                                    {scratched ? run.scratched(text) : text}
                                </span>
                            </span>
                        )}
                        <small aria-hidden="true">{index + 1}</small>
                    </span>
                )
            })}
        </fieldset>
    )
}
