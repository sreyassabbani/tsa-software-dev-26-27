import type { StandardVisual } from "@/engine/timeline"
import { GlyphRow } from "./glyph"
import { Tally } from "./tally"

/** Draws one scene's visual. Every kind the engine defines has a case here. */
export function SceneVisual({ visual }: { visual: StandardVisual }) {
    switch (visual.kind) {
        case "title":
            return (
                <div className="text-center">
                    {visual.kicker ? (
                        <p className="font-mono text-sm uppercase tracking-widest opacity-70">
                            {visual.kicker}
                        </p>
                    ) : null}
                    <p className="mt-3 font-semibold text-4xl leading-tight tracking-tight">
                        {visual.text}
                    </p>
                </div>
            )
        case "glyphs": {
            const highlighted = new Set(visual.highlight ?? [])
            return (
                <div className="flex flex-col items-center gap-2">
                    {visual.rows.map((row, index) => (
                        <GlyphRow
                            // biome-ignore lint/suspicious/noArrayIndexKey: rows are positional and may repeat
                            key={index}
                            text={row}
                            size="lg"
                            stateAt={(char) => (highlighted.has(char) ? "found" : "idle")}
                        />
                    ))}
                </div>
            )
        }
        case "tally":
            return (
                <div className="w-full max-w-sm">
                    <Tally entries={visual.entries} highlight={visual.highlight} />
                </div>
            )
        case "compare":
            return (
                <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:gap-6">
                    {[visual.left, visual.right].map((panel) => (
                        <div key={panel.label}>
                            <p className="mb-2 font-mono text-xs uppercase tracking-wider opacity-70">
                                {panel.label}
                            </p>
                            {panel.rows.map((row, index) => (
                                <p
                                    // biome-ignore lint/suspicious/noArrayIndexKey: rows are positional and may repeat
                                    key={index}
                                    className="font-mono text-sm [overflow-wrap:anywhere] sm:text-lg"
                                >
                                    {row}
                                </p>
                            ))}
                        </div>
                    ))}
                </div>
            )
        case "image":
            return (
                <figure className="flex flex-col items-center">
                    <img
                        src={visual.src}
                        alt={visual.alt}
                        className="max-h-[55dvh] w-auto rounded-tile"
                    />
                    <figcaption className="mt-2 text-xs opacity-60">{visual.credit}</figcaption>
                </figure>
            )
    }
}
