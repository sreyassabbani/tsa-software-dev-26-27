import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

const expressions = {
    reading: { y: 50, rx: 9, ry: 11, lookX: 2, lookY: 52, pupil: 5, mouth: "M42 70h16" },
    found: { y: 52, rx: 9, ry: 7, lookX: 3, lookY: 53, pupil: 4.5, mouth: "M40 70q12 6 22-3" },
    impressed: { y: 48, rx: 10, ry: 12, lookX: 0, lookY: 47, pupil: 4 },
    thinking: { y: 50, rx: 9, ry: 9, lookX: -3, lookY: 46, pupil: 4, mouth: "M44 71q6-4 12-1" }
} as const

export type SnagMood = keyof typeof expressions

export function Snag({
    mood = "reading",
    size = 40,
    className
}: {
    mood?: SnagMood
    size?: number
    className?: string
}) {
    const gradient = useId()
    const face = expressions[mood]

    return (
        <svg
            role="img"
            aria-label="Snag"
            width={size}
            height={size}
            viewBox="0 0 100 100"
            className={cn("snag", className)}
        >
            <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ff8a5c" />
                    <stop offset="1" stopColor="#ff5a3d" />
                </linearGradient>
            </defs>
            <path
                d="M22 14h46l18 18v46a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z"
                fill={`url(#${gradient})`}
            />
            <path d="M68 14v10a8 8 0 0 0 8 8h10" fill="var(--color-snag-edge)" />
            <g key={mood} className="snag-face" fill="var(--color-ink)" strokeLinecap="round">
                {[38, 62].map((x) => (
                    <g key={x}>
                        <ellipse cx={x} cy={face.y} rx={face.rx} ry={face.ry} fill="white" />
                        <circle cx={x + face.lookX} cy={face.lookY} r={face.pupil} />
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

export function SnagBubble({ children, className }: { children: ReactNode; className?: string }) {
    return <p className={cn("snag-bubble", className)}>{children}</p>
}
