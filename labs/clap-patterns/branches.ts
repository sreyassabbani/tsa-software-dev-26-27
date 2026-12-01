import { evaluateClaps } from "./evaluate"
import { bjorklund, bresenham, toussaint } from "./history"
import type { ClapRule } from "./rule"
import { findUnevenWindows } from "./windows"
export const branches = [
    { id: "tresillo", beats: 8, claps: 3, source: toussaint, rhythm: [1, 0, 0, 1, 0, 0, 1, 0] },
    { id: "cinquillo", beats: 8, claps: 5, source: toussaint, rhythm: [1, 0, 1, 1, 0, 1, 1, 0] },
    {
        id: "bossa-nova",
        beats: 16,
        claps: 5,
        source: toussaint,
        rhythm: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0]
    },
    { id: "accelerator", beats: 13, claps: 5, source: bjorklund },
    { id: "graphics", beats: 8, claps: 3, source: bresenham }
] as const
export function runBranch(rule: ClapRule, branch: (typeof branches)[number]) {
    const trace = evaluateClaps(rule, branch.beats, branch.claps)
    if (trace.kind === "invalid") return { branch, trace }
    let height = 0
    const points = [
        0,
        ...trace.pattern.map((clap) => {
            if (clap) height++
            return height
        })
    ]
    const lineError = points.map((y, x) => y - (x * branch.claps) / branch.beats)
    const matchesRhythm =
        "rhythm" in branch &&
        branch.rhythm.some((_, shift) =>
            branch.rhythm.every(
                (beat, i) => Boolean(beat) === trace.pattern[(i + shift) % branch.beats]
            )
        )
    return {
        branch,
        trace,
        windows: findUnevenWindows(trace.pattern),
        points,
        lineError,
        matchesRhythm
    }
}
