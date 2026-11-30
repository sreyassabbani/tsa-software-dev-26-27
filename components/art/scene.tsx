import { type ReactNode, useId } from "react"
import { Snag, type SnagMood } from "@/components/stage/snag"

export function Scene({
    label,
    sky,
    children
}: {
    label: string
    sky: readonly [string, string]
    children: ReactNode
}) {
    const gradient = useId()

    return (
        <svg
            role="img"
            aria-label={label}
            viewBox="0 0 200 240"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor={sky[0]} />
                    <stop offset="1" stopColor={sky[1]} />
                </linearGradient>
            </defs>
            <path d="M0 0h200v240H0z" fill={`url(#${gradient})`} />
            {children}
        </svg>
    )
}

export function Friend({
    x,
    y,
    size = 1,
    tilt = 0,
    color,
    shade,
    look = 1
}: {
    x: number
    y: number
    size?: number
    tilt?: number
    color: string
    shade: string
    look?: -1 | 0 | 1
}) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
            <ellipse cy="40" rx="18" ry="4" fill="#30304e" opacity=".12" />
            <path
                d="M-17 23C-17 9-12 1 0 1s17 8 17 22v5c0 8-6 11-17 11s-17-3-17-11z"
                fill={color}
            />
            <path d="M-17 25c6 6 23 7 34-2v5c0 8-6 11-17 11s-17-3-17-11z" fill={shade} />
            <ellipse
                cx="-7"
                cy="9"
                rx="5"
                ry="3"
                fill="#fff"
                opacity=".32"
                transform="rotate(-22 -7 9)"
            />
            <g fill="#33304c" transform={`translate(${look * 4} 0)`}>
                <ellipse cx="-4" cy="20" rx="1.7" ry="2.4" />
                <ellipse cx="4" cy="20" rx="1.7" ry="2.4" />
                <path d="M-2.5 25h5c-.3 3-4.7 3-5 0" />
            </g>
        </g>
    )
}

export function Cameo({ x, y, mood }: { x: number; y: number; mood: SnagMood }) {
    return (
        // biome-ignore lint/a11y/noAriaHiddenOnFocusable: This SVG group and its shapes cannot receive focus.
        <g transform={`translate(${x} ${y})`} aria-hidden="true" focusable="false">
            <ellipse cx="14" cy="25" rx="12" ry="3" fill="#30304e" opacity=".14" />
            <Snag size={28} mood={mood} />
        </g>
    )
}
