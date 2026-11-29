/**
 * Timelines for the three cinematic beats: the opening (the problem), the crux
 * (the adversary breaking the learner's invention) and the reveal (who invented
 * it first). Each scene is data, so the reel can be built from the learner's own
 * invention instead of a fixed video file.
 */

export type Beat = "open" | "crux" | "reveal"

/**
 * The longest each beat may run. Video sets up a problem, dramatizes a break or
 * rewards an invention. It never teaches the idea, so no beat may grow into a
 * lecture.
 */
export const BEAT_BUDGET_MS: Readonly<Record<Beat, number>> = {
    open: 10_000,
    crux: 8_000,
    reveal: 75_000
}

/** A column of text in a side-by-side comparison. */
export type ComparePanel = { readonly label: string; readonly rows: readonly string[] }

/** The visuals every scene player can draw. Labs can add their own kinds. */
export type StandardVisual =
    | { readonly kind: "title"; readonly text: string; readonly kicker?: string }
    | {
          readonly kind: "glyphs"
          readonly rows: readonly string[]
          /** Characters to highlight wherever they appear. */
          readonly highlight?: readonly string[]
      }
    | {
          readonly kind: "tally"
          readonly entries: readonly { readonly label: string; readonly count: number }[]
          readonly highlight?: string
      }
    | { readonly kind: "compare"; readonly left: ComparePanel; readonly right: ComparePanel }
    | {
          readonly kind: "image"
          readonly src: string
          readonly alt: string
          /** Source and licence, shown on screen. Archival images only. */
          readonly credit: string
      }

export type Scene<Visual = StandardVisual> = {
    readonly id: string
    readonly durationMs: number
    /** Always shown, because many people watch with the sound off. May contain {slots}. */
    readonly caption: string
    readonly visual: Visual
}

export type Timeline<Visual = StandardVisual> = {
    readonly beat: Beat
    readonly scenes: readonly Scene<Visual>[]
    readonly totalMs: number
}

/** Builds a timeline and rejects one that breaks the rules above. */
export function createTimeline<Visual = StandardVisual>(
    beat: Beat,
    scenes: readonly Scene<Visual>[]
): Timeline<Visual> {
    if (!(beat in BEAT_BUDGET_MS)) {
        throw new RangeError(`unknown beat: ${String(beat)}`)
    }
    if (scenes.length === 0) {
        throw new RangeError(`a ${beat} timeline needs at least one scene`)
    }
    const ids = new Set<string>()
    let totalMs = 0
    for (const scene of scenes) {
        if (ids.has(scene.id)) {
            throw new RangeError(`duplicate scene id: ${scene.id}`)
        }
        if (!Number.isFinite(scene.durationMs) || scene.durationMs <= 0) {
            throw new RangeError(`scene ${scene.id} needs a positive duration`)
        }
        if (scene.caption.trim() === "") {
            throw new RangeError(`scene ${scene.id} needs a caption`)
        }
        ids.add(scene.id)
        totalMs += scene.durationMs
    }
    if (totalMs > BEAT_BUDGET_MS[beat]) {
        throw new RangeError(
            `a ${beat} timeline may run ${BEAT_BUDGET_MS[beat]} ms at most; this one runs ${totalMs} ms`
        )
    }
    return { beat, scenes: [...scenes], totalMs }
}

export type Playhead<Visual> = {
    readonly index: number
    readonly scene: Scene<Visual>
    /** Time into the current scene. */
    readonly sceneElapsedMs: number
    /** Progress through the current scene, from 0 to 1. */
    readonly sceneProgress: number
    readonly done: boolean
}

/** Where the timeline is after `elapsedMs`. Past the end, it holds on the last scene. */
export function playheadAt<Visual>(
    timeline: Timeline<Visual>,
    elapsedMs: number
): Playhead<Visual> {
    if (!Number.isFinite(elapsedMs)) {
        throw new RangeError(`elapsedMs must be finite, got ${elapsedMs}`)
    }
    const clamped = Math.min(Math.max(elapsedMs, 0), timeline.totalMs)
    let sceneStart = 0
    for (const [index, scene] of timeline.scenes.entries()) {
        const sceneEnd = sceneStart + scene.durationMs
        const isLast = index === timeline.scenes.length - 1
        if (clamped < sceneEnd || isLast) {
            const sceneElapsedMs = Math.min(clamped - sceneStart, scene.durationMs)
            return {
                index,
                scene,
                sceneElapsedMs,
                sceneProgress: sceneElapsedMs / scene.durationMs,
                done: clamped >= timeline.totalMs
            }
        }
        sceneStart = sceneEnd
    }
    // createTimeline guarantees at least one scene, so the loop always returns.
    throw new Error("unreachable: a timeline always has a scene")
}

/** The time at which a scene starts. */
export function sceneStartMs<Visual>(timeline: Timeline<Visual>, index: number): number {
    if (!Number.isInteger(index) || index < 0 || index >= timeline.scenes.length) {
        throw new RangeError(`no scene at index ${index}`)
    }
    let start = 0
    for (let i = 0; i < index; i++) {
        start += (timeline.scenes[i] as Scene<Visual>).durationMs
    }
    return start
}

/**
 * Fills {slot} placeholders in captions with the learner's own values, such as
 * "Your key was {key}." A missing slot throws, so a reel never shows a raw
 * placeholder to a judge.
 */
export function fillSlots<Visual>(
    timeline: Timeline<Visual>,
    slots: Readonly<Record<string, string>>
): Timeline<Visual> {
    const scenes = timeline.scenes.map((scene) => ({
        ...scene,
        caption: scene.caption.replace(/\{(\w+)\}/g, (_, name: string) => {
            const value = slots[name]
            if (value === undefined) {
                throw new RangeError(`scene ${scene.id} needs a value for {${name}}`)
            }
            return value
        })
    }))
    return createTimeline(timeline.beat, scenes)
}
