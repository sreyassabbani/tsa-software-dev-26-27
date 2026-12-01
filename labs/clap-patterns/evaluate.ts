import type { ClapRule } from "./rule"

export type ClapTrace =
    | {
          readonly kind: "played"
          readonly pattern: readonly boolean[]
          readonly counters: readonly number[]
      }
    | { readonly kind: "invalid"; readonly reason: string }

/** Run the same instruction on any supported loop, including its count check. */
export function evaluateClaps(rule: ClapRule, beats: number, claps: number): ClapTrace {
    if (
        !Number.isInteger(beats) ||
        beats < 2 ||
        beats > 16 ||
        !Number.isInteger(claps) ||
        claps < 1 ||
        claps >= beats
    ) {
        return { kind: "invalid", reason: "Use 2 to 16 beats and fewer claps than beats." }
    }
    if (rule.start >= beats)
        return { kind: "invalid", reason: "The starting number is outside this loop." }
    const pattern: boolean[] = []
    const counters: number[] = []
    let counter = rule.start
    for (let beat = 0; beat < beats; beat++) {
        if (rule.kind === "counter") {
            counter += claps
            const clap = counter >= beats
            if (clap) counter -= beats
            pattern.push(clap)
            counters.push(counter)
        } else {
            pattern.push(beat >= rule.start && (beat - rule.start) % rule.every === 0)
            counters.push(0)
        }
    }
    if (pattern.filter(Boolean).length !== claps)
        return { kind: "invalid", reason: "That instruction gives a different number of claps." }
    return { kind: "played", pattern, counters }
}
