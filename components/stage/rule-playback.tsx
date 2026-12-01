import {
    type LucideIcon,
    Pause,
    Play,
    RotateCcw,
    SkipForward,
    StepBack,
    StepForward
} from "lucide-react"
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { cn } from "@/lib/utils"

export function usePlayback(
    length: number,
    onReady?: (ready: boolean) => void,
    finished = false,
    interval = 760
) {
    const [frame, setFrame] = useState(finished ? length - 1 : 0)
    const [playing, setPlaying] = useState(!finished)
    const end = length - 1
    const current = Math.min(frame, end)
    useEffect(() => {
        if (!playing || current === end || matchMedia("(prefers-reduced-motion: reduce)").matches)
            return
        const timer = window.setTimeout(() => setFrame(current + 1), interval)
        return () => window.clearTimeout(timer)
    }, [current, end, playing, interval])
    useEffect(() => onReady?.(current === end), [current, end, onReady])
    const go = (index: number) => {
        setPlaying(false)
        setFrame(Math.max(0, Math.min(index, end)))
    }
    const toggle = () => {
        if (current === end) {
            setFrame(0)
            setPlaying(true)
        } else {
            setPlaying(!playing)
        }
    }
    return { current, end, playing, go, toggle }
}

const defaultCopy = {
    label: "Playback",
    back: "Back a step",
    next: "Next step",
    replay: "Replay",
    pause: "Pause",
    play: "Play",
    result: "Show result"
}

export function PlaybackControls({
    playback,
    copy = defaultCopy,
    showResultLabel = false
}: {
    playback: ReturnType<typeof usePlayback>
    copy?: typeof defaultCopy
    showResultLabel?: boolean
}) {
    const { current, end, playing, go, toggle } = playback
    const toggleLabel = current === end ? copy.replay : playing ? copy.pause : copy.play
    const ToggleIcon = current === end ? RotateCcw : playing ? Pause : Play
    const box = useRef<HTMLFieldSetElement>(null)
    // A step button that disables itself (Next at the end, Show result) would drop keyboard
    // focus to the top of the page. Hand it to the first control that can still be used.
    const goKeepingFocus = (index: number, event: MouseEvent<HTMLButtonElement>) => {
        const hadFocus = document.activeElement === event.currentTarget
        go(index)
        if (!hadFocus) return
        requestAnimationFrame(() => {
            const active = document.activeElement
            if (active instanceof HTMLButtonElement && !active.disabled) return
            const usable = [...(box.current?.querySelectorAll("button") ?? [])].find(
                (button) => !button.disabled && button.offsetParent !== null
            )
            usable?.focus()
        })
    }
    return (
        <fieldset
            ref={box}
            aria-label={copy.label}
            className="flex flex-wrap items-center gap-1 sm:gap-2 [&_svg]:text-[color:var(--owner-color,var(--color-you))]"
        >
            <IconButton
                tone="quiet"
                icon={StepBack}
                label={copy.back}
                disabled={current === 0}
                onClick={(event) => goKeepingFocus(current - 1, event)}
            />
            <IconButton
                tone="quiet"
                icon={ToggleIcon}
                label={toggleLabel}
                className="motion-reduce:hidden"
                onClick={toggle}
            />
            <IconButton
                tone="quiet"
                icon={StepForward}
                label={copy.next}
                disabled={current === end}
                onClick={(event) => goKeepingFocus(current + 1, event)}
            />
            {showResultLabel ? (
                <Button
                    tone="bare"
                    disabled={current === end}
                    onClick={(event) => goKeepingFocus(end, event)}
                >
                    <SkipForward size={17} aria-hidden="true" />
                    {copy.result}
                </Button>
            ) : (
                <IconButton
                    tone="bare"
                    icon={SkipForward}
                    label={copy.result}
                    disabled={current === end}
                    onClick={(event) => goKeepingFocus(end, event)}
                />
            )}
        </fieldset>
    )
}

export function RuleSteps({
    steps,
    active,
    split,
    icons
}: {
    steps: readonly string[]
    active?: number
    split?: number
    icons?: readonly LucideIcon[]
}) {
    return (
        <ol className="space-y-1">
            {steps.map((step, index) => {
                const Icon = icons?.[index]
                return (
                    <li
                        key={step}
                        aria-current={active === index ? "step" : undefined}
                        className={cn(
                            "grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-tile border border-transparent p-1.5 text-sm leading-snug aria-[current=step]:border-rule aria-[current=step]:bg-surface",
                            split === index &&
                                "border-accent bg-accent-soft aria-[current=step]:border-accent aria-[current=step]:bg-accent-soft"
                        )}
                    >
                        {Icon ? (
                            <Icon
                                size={16}
                                aria-hidden="true"
                                className="mt-0.5 text-[color:var(--owner-color,var(--color-you))]"
                            />
                        ) : (
                            <span className="font-mono text-xs leading-5">{index + 1}.</span>
                        )}
                        <span>
                            {split === index ? (
                                <span className="mb-0.5 block font-semibold text-accent">
                                    Rules differ here
                                </span>
                            ) : null}
                            {step}
                        </span>
                    </li>
                )
            })}
        </ol>
    )
}

export function TwoReadings({
    left,
    right,
    choices
}: {
    left: ReactNode
    right: ReactNode
    choices?: readonly [ReactNode, ReactNode]
}) {
    const column = cn(
        "min-w-0 border-rule border-t pt-3",
        choices && "row-span-3 grid grid-rows-subgrid"
    )
    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-x-8">
            {choices}
            <section aria-label="First reading" className={column}>
                {left}
            </section>
            <section aria-label="Second reading" className={column}>
                {right}
            </section>
        </div>
    )
}
