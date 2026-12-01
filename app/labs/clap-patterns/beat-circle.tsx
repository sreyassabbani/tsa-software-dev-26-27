import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import type { UnevenWindows } from "@/labs/clap-patterns"
import { circle } from "./script"

/** Each beat is a separate button, including when the circle is shown without sound. */
export function BeatCircle({
    pattern,
    onToggle
}: {
    pattern: readonly boolean[]
    onToggle?: (index: number) => void
}) {
    const [playing, setPlaying] = useState(false)
    const [beat, setBeat] = useState(0)
    const audio = useRef<AudioContext | null>(null)
    useEffect(() => {
        if (!playing || !pattern.length) return
        let index = 0
        const tick = () => {
            setBeat(index)
            const ctx = audio.current
            if (pattern[index] && ctx) {
                const oscillator = ctx.createOscillator()
                const gain = ctx.createGain()
                oscillator.type = "triangle"
                oscillator.frequency.value = 700
                gain.gain.setValueAtTime(0.16, ctx.currentTime)
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
                oscillator.connect(gain).connect(ctx.destination)
                oscillator.start()
                oscillator.stop(ctx.currentTime + 0.08)
            }
            index = (index + 1) % pattern.length
        }
        tick()
        const timer = window.setInterval(tick, 400)
        return () => window.clearInterval(timer)
    }, [playing, pattern])
    useEffect(
        () => () => {
            void audio.current?.close()
        },
        []
    )
    return (
        <div className="grid gap-3">
            <fieldset
                aria-label={circle.label}
                className="relative mx-auto aspect-square w-full max-w-72"
            >
                {pattern.map((clap, index) => {
                    const angle = (2 * Math.PI * index) / pattern.length - Math.PI / 2
                    return (
                        <button
                            // Beats have stable positions within this circle.
                            // biome-ignore lint/suspicious/noArrayIndexKey: the beat number is its identity
                            key={index}
                            type="button"
                            aria-label={`${circle.beat(index + 1)}: ${clap ? circle.clap : circle.rest}`}
                            aria-pressed={clap}
                            disabled={!onToggle}
                            onClick={() => onToggle?.(index)}
                            className={`absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-you ${clap ? "border-you bg-you text-white shadow-[0_4px_0_#1d3db8]" : "border-rule bg-white text-ink shadow-[0_4px_0_#d5cfc4]"}`}
                            style={{
                                left: `${50 + 39 * Math.cos(angle)}%`,
                                top: `${50 + 39 * Math.sin(angle)}%`
                            }}
                        >
                            {index + 1}
                            {playing && beat === index && (
                                <span
                                    aria-hidden="true"
                                    className="absolute -top-3 size-2 rounded-full bg-snag motion-reduce:hidden"
                                />
                            )}
                        </button>
                    )
                })}
            </fieldset>
            <Button
                type="button"
                tone="quiet"
                onClick={() => {
                    if (!playing && typeof AudioContext !== "undefined") {
                        try {
                            audio.current ??= new AudioContext()
                            void audio.current.resume().catch(() => {})
                        } catch {
                            /* Playback remains visual. */
                        }
                    }
                    setPlaying(!playing)
                }}
            >
                {playing ? circle.stop : circle.play}
            </Button>
        </div>
    )
}

export function WindowStrip({
    pattern,
    windows
}: {
    pattern: readonly boolean[]
    windows: UnevenWindows
}) {
    return (
        <div className="grid gap-2">
            {([windows.first, windows.second] as const).map((window, row) => (
                <fieldset
                    key={row === 0 ? "first" : "second"}
                    aria-label={`${row === 0 ? "First" : "Second"} stretch: ${window.count} claps`}
                    className="flex flex-wrap gap-1"
                >
                    {Array.from({ length: windows.length }, (_, offset) => {
                        const index = (window.start + offset) % pattern.length
                        return (
                            <span
                                key={index}
                                className="flex size-11 items-center justify-center rounded-tile border-2 border-snag"
                            >
                                {index + 1}
                                {pattern[index] ? " ●" : " ○"}
                            </span>
                        )
                    })}
                </fieldset>
            ))}
        </div>
    )
}
