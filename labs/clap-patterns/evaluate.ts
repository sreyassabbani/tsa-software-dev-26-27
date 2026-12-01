import type { ClapRule, CounterValue } from "./rule"
export type ClapTrace =
    | {
          readonly kind: "played"
          readonly pattern: readonly boolean[]
          readonly counters: readonly number[]
      }
    | { readonly kind: "invalid"; readonly reason: string }
export function evaluateClaps(rule: ClapRule, beats: number, claps: number): ClapTrace {
    if (
        !Number.isInteger(beats) ||
        beats < 2 ||
        beats > 16 ||
        !Number.isInteger(claps) ||
        claps < 1 ||
        claps >= beats
    )
        return { kind: "invalid", reason: "Use 2 to 16 beats and fewer claps than beats." }
    if ("start" in rule && rule.start >= beats)
        return { kind: "invalid", reason: "The starting number is outside this loop." }
    let pattern = Array<boolean>(beats).fill(false)
    const counters: number[] = []
    if (rule.kind === "counter") {
        const resolve = (v: CounterValue | undefined, fallback: number) =>
            v === "beats" ? beats : v === "claps" ? claps : (v ?? fallback)
        let counter = rule.start
        for (let i = 0; i < beats; i++) {
            counter += resolve(rule.add, claps)
            if (counter >= resolve(rule.threshold, beats)) {
                pattern[i] = true
                counter -= resolve(rule.subtract, beats)
            }
            counters.push(counter)
        }
    } else if (rule.kind === "stride") {
        pattern = pattern.map((_, i) => i >= rule.start && (i - rule.start) % rule.every === 0)
    } else if (rule.kind === "gaps") {
        let position = rule.start
        for (let i = 0; i < claps; i++) {
            if (pattern[position])
                return { kind: "invalid", reason: "Two claps land on the same beat." }
            pattern[position] = true
            position = (position + (rule.pattern[i % rule.pattern.length] ?? 0)) % beats
        }
        if (position !== rule.start)
            return { kind: "invalid", reason: "The gaps do not return to the start." }
    } else if (rule.kind === "rounded") {
        for (let i = 0; i < claps; i++) {
            const position =
                ((Math[rule.rounding]((i * beats) / claps + rule.offset) % beats) + beats) % beats
            if (pattern[position])
                return { kind: "invalid", reason: "Two claps land on the same beat." }
            pattern[position] = true
        }
    } else {
        let groups = [
            ...Array.from({ length: claps }, () => [true]),
            ...Array.from({ length: beats - claps }, () => [false])
        ]
        let rounds = 0
        while (rounds < (rule.maxRounds ?? 16)) {
            const first = groups[0]
            if (!first) break
            let split = 1
            while (split < groups.length && groups[split]?.join() === first.join()) split++
            if (split === groups.length) break
            const count = Math.min(split, groups.length - split)
            const next = Array.from({ length: count }, (_, i) => [
                ...(groups[i] ?? []),
                ...(groups[split + i] ?? [])
            ])
            groups = [...next, ...groups.slice(count, split), ...groups.slice(split + count)]
            rounds++
        }
        pattern = groups.flat()
    }
    if (pattern.filter(Boolean).length !== claps)
        return { kind: "invalid", reason: "That instruction gives a different number of claps." }
    return { kind: "played", pattern, counters }
}
