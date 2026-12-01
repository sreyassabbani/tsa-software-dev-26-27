import { Check, Landmark, type LucideIcon } from "lucide-react"

export type IsoTileState = "done" | "next" | "live" | "soon" | "capstone" | "capstone-done"

export function IsoTile({
    state,
    icon: Icon,
    size = 96
}: {
    state: IsoTileState
    icon: LucideIcon
    size?: number
}) {
    const gold = state === "capstone" || state === "capstone-done"
    const muted = state === "soon"
    const FaceIcon = gold ? Landmark : state === "done" ? Check : Icon
    const top = gold ? "var(--color-gold)" : muted ? "var(--color-paper-deep)" : "var(--color-you)"
    const edge = gold
        ? "var(--color-gold-edge)"
        : muted
          ? "var(--color-quiet-edge)"
          : "var(--color-you-edge)"
    const ink = gold
        ? "#674407"
        : muted
          ? "color-mix(in srgb, var(--color-ink-soft) 70%, var(--color-paper-deep))"
          : "white"
    const lift = state === "next" ? 5 : 12

    return (
        <svg aria-hidden="true" width={size} height={(size * 78) / 100} viewBox="0 0 100 78">
            <path
                d={`M5 ${24 + lift} 46 ${1 + lift}q4-2 8 0l41 23q3 2 3 4V47q0 3-3 5
                    L54 75q-4 2-8 0L5 52q-3-2-3-5V${28 + lift}q0-2 3-4Z`}
                fill={edge}
            />
            <path
                d={`M50 ${54 + lift} 98 ${28 + lift}V47q0 3-3 5L54 75q-2 1-4 1Z`}
                fill="var(--color-ink)"
                opacity=".13"
            />
            <g transform={`translate(0 ${lift})`}>
                <path d="M46 1q4-2 8 0l41 23q6 3 0 7L54 54q-4 2-8 0L5 31q-6-4 0-7Z" fill={top} />
                <g transform="matrix(1 .29 -.87 .5 49 18)" color={ink}>
                    <FaceIcon size={25} strokeWidth={2} />
                </g>
                {state === "capstone-done" ? (
                    <g transform="matrix(.55 .16 -.48 .28 72 18)" color="white">
                        <Check size={24} strokeWidth={3} />
                    </g>
                ) : null}
            </g>
        </svg>
    )
}
