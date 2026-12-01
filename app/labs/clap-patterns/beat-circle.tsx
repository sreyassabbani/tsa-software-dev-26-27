import { circle } from "./script"

/** Each beat is a separate button, including when the circle is shown without sound. */
export function BeatCircle({
    pattern,
    onToggle
}: {
    pattern: readonly boolean[]
    onToggle?: (index: number) => void
}) {
    return (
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
                    </button>
                )
            })}
        </fieldset>
    )
}
