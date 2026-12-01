import { type ComponentType, type ReactNode, useEffect, useId, useRef } from "react"
import { cn } from "@/lib/utils"

const expressions = {
    reading: { y: 50, rx: 9, ry: 11, lookX: 2, lookY: 52, pupil: 5, mouth: "M42 70h16" },
    found: { y: 52, rx: 9, ry: 7, lookX: 3, lookY: 53, pupil: 4.5, mouth: "M40 70q12 6 22-3" },
    impressed: { y: 48, rx: 10, ry: 12, lookX: 0, lookY: 47, pupil: 4 },
    thinking: { y: 50, rx: 9, ry: 9, lookX: -3, lookY: 46, pupil: 4, mouth: "M44 71q6-4 12-1" }
} as const

export type SnagMood = keyof typeof expressions
type Face = (typeof expressions)[SnagMood]

const eyes = [38, 62] as const
/** How far (in the 100-unit drawing) the cursor must be before the pupils reach the rim. */
const fullLookDistance = 60

/**
 * Moves the pupils toward the pointer. Writes transforms straight to the DOM once per
 * frame so a moving mouse never re-renders React. Off for reduced motion, and the
 * pupils go back to the mood's own pose when the pointer leaves the window.
 */
function useWatchPointer(
    svg: React.RefObject<SVGSVGElement | null>,
    pupils: React.RefObject<(SVGCircleElement | null)[]>,
    face: Face,
    enabled: boolean
) {
    useEffect(() => {
        if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return
        let frame = 0
        let pointer: { x: number; y: number } | null = null

        const draw = () => {
            frame = 0
            const box = svg.current?.getBoundingClientRect()
            eyes.forEach((eyeX, index) => {
                const pupil = pupils.current[index]
                if (!pupil) return
                if (!pointer || !box || box.width === 0) {
                    pupil.style.transform = ""
                    return
                }
                const dx = ((pointer.x - box.left) / box.width) * 100 - eyeX
                const dy = ((pointer.y - box.top) / box.height) * 100 - face.y
                const distance = Math.hypot(dx, dy)
                const reach = Math.min(1, distance / fullLookDistance) / (distance || 1)
                const x = eyeX + dx * reach * (face.rx - face.pupil * 0.5)
                const y = face.y + dy * reach * (face.ry - face.pupil * 0.5)
                pupil.style.transform = `translate(${x - (eyeX + face.lookX)}px, ${y - face.lookY}px)`
            })
        }
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(draw)
        }
        const move = (event: PointerEvent) => {
            pointer = { x: event.clientX, y: event.clientY }
            schedule()
        }
        const leave = () => {
            pointer = null
            schedule()
        }

        window.addEventListener("pointermove", move, { passive: true })
        document.documentElement.addEventListener("pointerleave", leave)
        window.addEventListener("blur", leave)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("pointermove", move)
            document.documentElement.removeEventListener("pointerleave", leave)
            window.removeEventListener("blur", leave)
            for (const pupil of pupils.current) if (pupil) pupil.style.transform = ""
        }
    }, [svg, pupils, face, enabled])
}

export function Snag({
    mood = "reading",
    size = 40,
    watchPointer = false,
    className
}: {
    mood?: SnagMood
    size?: number
    /** Eyes follow the cursor. Use it on Snag's big moments, not on every small Snag. */
    watchPointer?: boolean
    className?: string
}) {
    const id = useId()
    const face = expressions[mood]
    const svg = useRef<SVGSVGElement>(null)
    const pupils = useRef<(SVGCircleElement | null)[]>([])
    useWatchPointer(svg, pupils, face, watchPointer)

    return (
        <svg
            ref={svg}
            role="img"
            aria-label="Snag"
            width={size}
            height={size}
            viewBox="0 0 100 100"
            className={cn("snag", className)}
        >
            <defs>
                <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ff8a5c" />
                    <stop offset="1" stopColor="#ff5a3d" />
                </linearGradient>
                {eyes.map((x) => (
                    <clipPath key={x} id={`${id}-eye-${x}`}>
                        <ellipse cx={x} cy={face.y} rx={face.rx} ry={face.ry} />
                    </clipPath>
                ))}
            </defs>
            <path
                d="M22 14h46l18 18v46a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z"
                fill={`url(#${id}-fill)`}
            />
            <path d="M68 14v10a8 8 0 0 0 8 8h10" fill="var(--color-snag-edge)" />
            <g key={mood} className="snag-face" fill="var(--color-ink)" strokeLinecap="round">
                {eyes.map((x, index) => (
                    <g key={x}>
                        <ellipse cx={x} cy={face.y} rx={face.rx} ry={face.ry} fill="white" />
                        <g clipPath={`url(#${id}-eye-${x})`}>
                            <circle
                                ref={(element) => {
                                    pupils.current[index] = element
                                }}
                                className="snag-pupil"
                                cx={x + face.lookX}
                                cy={face.lookY}
                                r={face.pupil}
                            />
                        </g>
                    </g>
                ))}
                {mood === "found" ? (
                    <path d="M29 44l17 4M71 44l-17 4" stroke="var(--color-ink)" strokeWidth="3" />
                ) : null}
                {"mouth" in face ? (
                    <path d={face.mouth} fill="none" stroke="var(--color-ink)" strokeWidth="3" />
                ) : (
                    <ellipse cx="50" cy="71" rx="5" ry="6" />
                )}
            </g>
        </svg>
    )
}

export function SnagBubble({
    children,
    className,
    as: Bubble = "p"
}: {
    children: ReactNode
    className?: string
    as?: "p" | ComponentType<{ children: ReactNode; className?: string }>
}) {
    return <Bubble className={cn("snag-bubble", className)}>{children}</Bubble>
}
