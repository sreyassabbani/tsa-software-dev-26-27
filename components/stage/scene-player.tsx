import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { paceForReading, SPEEDS } from "@/engine/pace"
import { playheadAt, type StandardVisual, sceneStartMs, type Timeline } from "@/engine/timeline"
import { SceneVisual } from "./scene-visual"
import { loadSpeed, SpeedControl } from "./speed-control"

const beatLabel = { open: "The problem", crux: "What broke it", reveal: "Who invented it" } as const

/**
 * Plays one cinematic beat full screen, the way a phone plays a story: progress
 * segments on top, captions always on. Each scene stays up long enough to
 * read its text, scaled by the viewer's speed. Tap the scene or press Space to
 * pause, ← and → to step through scenes, Skip or Escape to leave.
 */
export function ScenePlayer({
    timeline,
    onClose
}: {
    timeline: Timeline<StandardVisual>
    onClose: () => void
}) {
    const paced = useMemo(() => paceForReading(timeline), [timeline])
    const [elapsedMs, setElapsedMs] = useState(0)
    const [paused, setPaused] = useState(false)
    const [speed, setSpeed] = useState<number>(SPEEDS.standard)
    const [speedOpen, setSpeedOpen] = useState(false)
    const speedRef = useRef(speed)
    speedRef.current = speed
    const playhead = playheadAt(paced, elapsedMs)

    // Read the saved speed after mount so server and client render the same.
    useEffect(() => setSpeed(loadSpeed()), [])
    const closed = useRef(false)

    const close = useCallback(() => {
        if (!closed.current) {
            closed.current = true
            onClose()
        }
    }, [onClose])

    const next = useCallback(() => {
        const nextIndex = playhead.index + 1
        if (nextIndex >= paced.scenes.length) {
            close()
        } else {
            setElapsedMs(sceneStartMs(paced, nextIndex))
        }
    }, [playhead.index, paced, close])

    // Back goes to the previous scene; on the first scene it starts it over.
    const back = useCallback(() => {
        setElapsedMs(sceneStartMs(paced, Math.max(0, playhead.index - 1)))
    }, [playhead.index, paced])

    // The clock runs at the viewer's speed. It stops while paused, while the
    // speed menu is open, and once the last scene has played.
    useEffect(() => {
        if (paused || speedOpen || playhead.done) {
            return
        }
        let frame = 0
        let last = performance.now()
        const tick = (now: number) => {
            const delta = now - last
            last = now
            setElapsedMs((elapsed) => elapsed + delta * speedRef.current)
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [paused, speedOpen, playhead.done])

    // Hold on the last frame for a moment, then hand control back.
    useEffect(() => {
        if (!playhead.done) {
            return
        }
        const timer = setTimeout(close, 600)
        return () => clearTimeout(timer)
    }, [playhead.done, close])

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            // The speed menu owns the keyboard while it's open: arrows move its
            // slider and Escape closes it, not the story.
            if (speedOpen || event.defaultPrevented) return
            if (event.key === "Escape") {
                close()
            } else if (event.key === "ArrowRight") {
                next()
            } else if (event.key === "ArrowLeft") {
                back()
            } else if (
                event.key === " " &&
                !(event.target instanceof HTMLElement && event.target.closest("button, a, input"))
            ) {
                event.preventDefault()
                setPaused((wasPaused) => !wasPaused)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [close, next, back, speedOpen])

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={beatLabel[timeline.beat]}
            className="scene-player"
        >
            <div className="flex gap-1 px-4 pt-[max(env(safe-area-inset-top),0.75rem)]">
                {paced.scenes.map((scene, index) => {
                    const filled =
                        index < playhead.index
                            ? 1
                            : index === playhead.index
                              ? playhead.sceneProgress
                              : 0
                    return (
                        <span
                            key={scene.id}
                            className="h-0.5 flex-1 overflow-hidden rounded-full bg-paper/25"
                        >
                            <span
                                className="block h-full bg-paper"
                                style={{ width: `${filled * 100}%` }}
                            />
                        </span>
                    )
                })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 pt-3">
                <span className="font-mono text-xs uppercase tracking-widest opacity-60">
                    {beatLabel[timeline.beat]}
                    {paused ? " · paused" : ""}
                </span>
                <span className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={back}
                        className="min-h-11 rounded-tile px-3 text-sm opacity-80 hover:opacity-100"
                    >
                        Back
                    </button>
                    <button
                        type="button"
                        onClick={next}
                        className="min-h-11 rounded-tile px-3 text-sm opacity-80 hover:opacity-100"
                    >
                        Next
                    </button>
                    <SpeedControl
                        speed={speed}
                        onSpeedChange={setSpeed}
                        open={speedOpen}
                        onOpenChange={setSpeedOpen}
                    />
                    <button
                        type="button"
                        onClick={close}
                        className="min-h-11 rounded-tile px-3 text-sm opacity-80 hover:opacity-100"
                    >
                        Skip
                    </button>
                </span>
            </div>

            <button
                type="button"
                aria-label={paused ? "Play" : "Pause"}
                onClick={() => setPaused((wasPaused) => !wasPaused)}
                className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center p-4 sm:p-6"
            >
                <span
                    key={playhead.scene.id}
                    className="flex w-full min-w-0 animate-scene-in justify-center"
                >
                    <SceneVisual visual={playhead.scene.visual} />
                </span>
            </button>

            <p
                aria-live="polite"
                className="mx-auto w-full max-w-3xl px-4 pb-[max(env(safe-area-inset-bottom),1.5rem)] text-center text-lg leading-snug sm:px-6"
            >
                {playhead.scene.caption}
            </p>
        </div>
    )
}
