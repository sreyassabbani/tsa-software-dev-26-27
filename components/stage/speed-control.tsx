import { Popover } from "@base-ui/react/popover"
import { Slider } from "@base-ui/react/slider"
import { Gauge } from "lucide-react"
import { clampSpeed, SPEEDS } from "@/engine/pace"

const STORAGE_KEY = "reframe:scene-speed"

/** The viewer's last speed. Storage can be missing or blocked, so it falls back quietly. */
export function loadSpeed(): number {
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        return saved === null ? SPEEDS.standard : clampSpeed(Number(saved))
    } catch {
        return SPEEDS.standard
    }
}

function saveSpeed(speed: number) {
    try {
        window.localStorage.setItem(STORAGE_KEY, String(speed))
    } catch {
        // A private window can refuse storage; the speed still applies for this story.
    }
}

const label = (speed: number) => `${speed}×`

/** A speed button that opens a slider, for the scene player's top bar. */
export function SpeedControl({
    speed,
    onSpeedChange,
    open,
    onOpenChange
}: {
    speed: number
    onSpeedChange: (speed: number) => void
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const change = (value: number) => {
        const next = clampSpeed(value)
        onSpeedChange(next)
        saveSpeed(next)
    }

    return (
        <Popover.Root open={open} onOpenChange={onOpenChange}>
            <Popover.Trigger
                aria-label={`Playback speed, ${label(speed)}`}
                className="flex min-h-11 items-center gap-1.5 rounded-tile px-3 font-mono text-sm opacity-80 hover:opacity-100 data-[popup-open]:opacity-100"
            >
                <Gauge aria-hidden="true" size={16} strokeWidth={1.75} />
                {label(speed)}
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-[60]">
                    <Popover.Popup className="speed-popup">
                        <div className="flex items-baseline justify-between">
                            <Popover.Title className="text-sm">Speed</Popover.Title>
                            <span className="font-mono text-sm tabular-nums">{label(speed)}</span>
                        </div>
                        <Slider.Root
                            value={speed}
                            min={SPEEDS.min}
                            max={SPEEDS.max}
                            step={SPEEDS.step}
                            onValueChange={change}
                            className="mt-3"
                        >
                            <Slider.Control className="flex h-6 w-full touch-none items-center">
                                <Slider.Track className="speed-track">
                                    <Slider.Indicator className="speed-indicator" />
                                    <Slider.Thumb
                                        className="speed-thumb"
                                        getAriaLabel={() => "Playback speed"}
                                        getAriaValueText={(_, value) =>
                                            `${value} times normal speed`
                                        }
                                    />
                                </Slider.Track>
                            </Slider.Control>
                        </Slider.Root>
                        <div className="mt-1 flex justify-between font-mono text-[11px] opacity-60">
                            <span>{label(SPEEDS.min)}</span>
                            <span>{label(SPEEDS.max)}</span>
                        </div>
                        {speed !== SPEEDS.standard ? (
                            <button
                                type="button"
                                onClick={() => change(SPEEDS.standard)}
                                className="mt-2 text-xs underline underline-offset-4 opacity-80 hover:opacity-100"
                            >
                                Reset to {label(SPEEDS.standard)}
                            </button>
                        ) : null}
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    )
}
