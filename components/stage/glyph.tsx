import { cn } from "@/lib/utils"

/**
 * A glyph is one character of machine output: a letter of a cipher, a bit of a
 * code, a mark on a ballot. Its state says what the learner or the adversary is
 * doing with it, and pass and fail always carry a ✓ or ✗ shape, not just color.
 */
export type GlyphState = "idle" | "active" | "found" | "pass" | "fail"

const stateClass: Record<GlyphState, string> = {
    idle: "border-current/20",
    active: "border-accent text-accent",
    found: "border-accent bg-accent text-paper",
    pass: "border-pass text-pass",
    fail: "border-fail text-fail"
}

const stateMark: Partial<Record<GlyphState, string>> = { pass: "✓", fail: "✗" }

const sizeClass = {
    sm: "h-7 min-w-6 px-1 text-sm",
    md: "h-9 min-w-8 px-1.5 text-lg",
    lg: "h-12 min-w-10 px-2 text-2xl"
} as const

export type GlyphSize = keyof typeof sizeClass

export function Glyph({
    char,
    state = "idle",
    size = "md"
}: {
    char: string
    state?: GlyphState
    size?: GlyphSize
}) {
    if (char === " ") {
        return <span aria-hidden className="w-2 shrink-0" />
    }
    const mark = stateMark[state]
    return (
        <span
            aria-hidden
            className={cn(
                "relative inline-flex items-center justify-center rounded-tile border font-mono tabular-nums transition-colors duration-200",
                sizeClass[size],
                stateClass[state]
            )}
        >
            {char}
            {mark ? (
                <span className="-top-1.5 -right-1.5 absolute text-[10px] leading-none">
                    {mark}
                </span>
            ) : null}
        </span>
    )
}

/**
 * A row of glyphs with one accessible label, so a screen reader hears the
 * message instead of a list of boxes.
 */
export function GlyphRow({
    text = "",
    tokens,
    stateAt,
    size = "md",
    label
}: {
    text?: string
    /** Used instead of `text` when one box holds more than a character, such as a number. */
    tokens?: readonly string[]
    stateAt?: (char: string, index: number) => GlyphState
    size?: GlyphSize
    label?: string
}) {
    const boxes = tokens ?? [...text]
    return (
        <span
            role="img"
            aria-label={label ?? boxes.join("")}
            className="inline-flex flex-wrap gap-1"
        >
            {boxes.map((char, index) => (
                <Glyph
                    // biome-ignore lint/suspicious/noArrayIndexKey: a glyph's position is its identity
                    key={index}
                    char={char}
                    size={size}
                    state={stateAt?.(char, index) ?? "idle"}
                />
            ))}
        </span>
    )
}
