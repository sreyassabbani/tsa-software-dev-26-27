import { evaluateClaps } from "./evaluate"
import type { ClapRule } from "./rule"
import { findUnevenWindows } from "./windows"
export type ClapFamilyId = "balanced" | "grouping" | "fixed-origin" | "clumped" | "partial"
export function recognizeClaps(rule: ClapRule): readonly ClapFamilyId[] {
    let balanced = true
    let origin = true
    for (let beats = 2; beats <= 16; beats++)
        for (let claps = 1; claps < beats; claps++) {
            const trace = evaluateClaps(rule, beats, claps)
            if (trace.kind === "invalid") return ["partial"]
            if (findUnevenWindows(trace.pattern)) balanced = false
            let count = 0
            for (let i = 0; i < beats; i++) {
                count += claps
                const clap = count >= beats
                if (clap) count -= beats
                if (trace.pattern[i] !== clap) origin = false
            }
        }
    return [
        ...(balanced ? ["balanced" as const] : ["clumped" as const]),
        ...(origin ? ["fixed-origin" as const] : []),
        ...(balanced && rule.kind === "pair" ? ["grouping" as const] : [])
    ]
}
