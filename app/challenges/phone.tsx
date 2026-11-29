import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

export function Gig({
    entrance,
    setEntrance
}: {
    entrance: string
    setEntrance: (v: string) => void
}) {
    return (
        <>
            <h1 className="scene-title">Back room sessions.</h1>
            <p className="scene-line">“Running late. Which door?”</p>
            <div className="chat-stage">
                <strong>Venue update</strong>
                <p className="bubble">Rain tonight. Use the side entrance.</p>
            </div>
            <label className="sheet block">
                Entrance on your flyer
                <select
                    className="ink-input"
                    value={entrance}
                    onChange={(e) => setEntrance(e.target.value)}
                >
                    <option>Main entrance</option>
                    <option>Side entrance</option>
                </select>
            </label>
        </>
    )
}

// Stop-motion poses from takeoff through landing, followed by a camera drop.
const poses = [
    [0, 0, 0],
    [8, -15, -12],
    [14, -45, 40],
    [22, -62, 160],
    [29, -42, 285],
    [35, -12, 350],
    [39, 0, 360],
    [42, 0, 360],
    [44, 0, 360]
] as const
export const landingFrame = 6
export function SkateClip({ end, setEnd }: { end: number; setEnd: (v: number) => void }) {
    const [frame, setFrame] = useState(0)
    const [playing, setPlaying] = useState(false)
    useEffect(() => {
        if (!playing) return
        const timer = window.setInterval(() => setFrame((f) => (f + 1) % (end + 1)), 190)
        return () => window.clearInterval(timer)
    }, [playing, end])
    const [x, y, roll] = poses[Math.min(frame, end)] ?? poses[0]
    return (
        <>
            <h1 className="scene-title">One clean flip.</h1>
            <p className="scene-line">
                Jules landed it. The camera kept rolling into the pavement. Where would you cut?
            </p>
            <div
                className={`skate-film ${frame > landingFrame ? "camera-drop" : ""}`}
                role="img"
                aria-label={
                    frame > landingFrame
                        ? "The lens points at the pavement"
                        : frame === landingFrame
                          ? "Board lands on its wheels"
                          : frame === 0
                            ? "Board on the ground"
                            : "Board in motion"
                }
            >
                <div
                    className="deck"
                    style={{
                        transform: `translate(${x}px,${y}px) rotateX(${roll}deg) rotate(-5deg)`
                    }}
                >
                    <i />
                    <i />
                </div>
            </div>
            <div className="my-4 flex items-center gap-4">
                <Button tone="quiet" onClick={() => setPlaying(!playing)}>
                    {playing ? "Pause clip" : "Play clip"}
                </Button>
                <span className="font-mono text-sm">
                    Frame {frame + 1} / {end + 1}
                </span>
            </div>
            <label className="block">
                End the clip at frame {end + 1}
                <input
                    className="block w-full min-h-11"
                    type="range"
                    min={0}
                    max={poses.length - 1}
                    value={end}
                    onChange={(e) => {
                        const next = Number(e.target.value)
                        setEnd(next)
                        setFrame(next)
                        setPlaying(false)
                    }}
                />
            </label>
        </>
    )
}
