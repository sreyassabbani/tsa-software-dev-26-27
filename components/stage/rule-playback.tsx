import { type ReactNode, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function usePlayback(length: number, onReady?: (ready: boolean) => void) {
    const [frame, setFrame] = useState(0)
    const [playing, setPlaying] = useState(true)
    const end = length - 1
    const current = Math.min(frame, end)
    useEffect(() => {
        if (!playing || current === end || matchMedia("(prefers-reduced-motion: reduce)").matches)
            return
        const timer = window.setTimeout(() => setFrame(current + 1), 760)
        return () => window.clearTimeout(timer)
    }, [current, end, playing])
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

export function PlaybackControls({ playback }: { playback: ReturnType<typeof usePlayback> }) {
    const { current, end, playing, go, toggle } = playback
    return (
        <fieldset aria-label="Playback" className="flex flex-wrap items-center gap-1 sm:gap-2">
            <Button tone="quiet" disabled={current === 0} onClick={() => go(current - 1)}>
                Back a step
            </Button>
            <Button tone="quiet" disabled={current === end} onClick={() => go(current + 1)}>
                Next step
            </Button>
            <Button tone="bare" className="motion-reduce:hidden" onClick={toggle}>
                {current === end ? "Replay" : playing ? "Pause" : "Play"}
            </Button>
            <Button
                tone="bare"
                className="hidden motion-reduce:inline-flex"
                onClick={() => go(end)}
            >
                Show result
            </Button>
        </fieldset>
    )
}

export function RuleSteps({
    steps,
    active,
    split
}: {
    steps: readonly string[]
    active?: number
    split?: number
}) {
    return (
        <ol className="space-y-1">
            {steps.map((step, index) => (
                <li
                    key={step}
                    aria-current={active === index ? "step" : undefined}
                    className={cn(
                        "grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-tile border border-transparent p-1.5 text-sm leading-snug aria-[current=step]:border-rule aria-[current=step]:bg-surface",
                        split === index &&
                            "border-accent bg-accent-soft aria-[current=step]:border-accent aria-[current=step]:bg-accent-soft"
                    )}
                >
                    <span className="font-mono text-xs leading-5">{index + 1}.</span>
                    <span>
                        {split === index ? (
                            <span className="mb-0.5 block font-semibold text-accent">
                                Rules differ here
                            </span>
                        ) : null}
                        {step}
                    </span>
                </li>
            ))}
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
