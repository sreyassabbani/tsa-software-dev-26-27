/**
 * Reading pace for scene players. Authors set a minimum length for each scene;
 * the player holds a scene long enough to read everything on it. Pacing is
 * presentation, so a paced timeline may run past the beat's authoring budget.
 */
import type { Scene, StandardVisual, Timeline } from "./timeline"

/** Time to take in the visual before reading starts, at 1×. */
export const SETTLE_MS = 2500
/** About 150 words a minute, a relaxed pace for reading aloud in your head, at 1×. */
export const MS_PER_WORD = 400

export const SPEEDS = { min: 0.5, max: 3, step: 0.25, standard: 2 } as const

export function wordCount(text: string): number {
    return text.split(/\s+/u).filter((word) => /[\p{L}\p{N}]/u.test(word)).length
}

/** The words a viewer reads on a visual. Glyph rows are looked at, not read. */
export function visualWords(visual: StandardVisual): number {
    switch (visual.kind) {
        case "title":
            return wordCount(`${visual.kicker ?? ""} ${visual.text}`)
        case "compare":
            return wordCount(
                [
                    visual.left.label,
                    ...visual.left.rows,
                    visual.right.label,
                    ...visual.right.rows
                ].join(" ")
            )
        case "tally":
            return wordCount(visual.entries.map((entry) => entry.label).join(" "))
        case "image":
            return wordCount(visual.credit)
        case "glyphs":
            return 0
    }
}

export function readingMs(scene: Scene<StandardVisual>): number {
    const words = wordCount(scene.caption) + visualWords(scene.visual)
    return Math.max(scene.durationMs, SETTLE_MS + words * MS_PER_WORD)
}

/** The same timeline, with every scene held long enough to read at 1×. */
export function paceForReading(timeline: Timeline<StandardVisual>): Timeline<StandardVisual> {
    const scenes = timeline.scenes.map((scene) => ({ ...scene, durationMs: readingMs(scene) }))
    const totalMs = scenes.reduce((sum, scene) => sum + scene.durationMs, 0)
    return { beat: timeline.beat, scenes, totalMs }
}

/** Snaps any number to an allowed playback speed. */
export function clampSpeed(speed: number): number {
    if (!Number.isFinite(speed)) return SPEEDS.standard
    const snapped = Math.round(speed / SPEEDS.step) * SPEEDS.step
    return Math.min(SPEEDS.max, Math.max(SPEEDS.min, snapped))
}
