import { evaluateClaps } from "./evaluate"
import { bjorklund, bresenham, toussaint } from "./history"
import type { ClapRule } from "./rule"
import { findUnevenWindows } from "./windows"
export const branches = [
    { id: "tresillo", beats: 8, claps: 3, source: toussaint },
    { id: "cinquillo", beats: 8, claps: 5, source: toussaint },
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
    return { branch, trace, windows: findUnevenWindows(trace.pattern), points }
}
