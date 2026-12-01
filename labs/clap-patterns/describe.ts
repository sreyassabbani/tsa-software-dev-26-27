import type { ClapRule } from "./rule"
export function describeClapRule(rule: ClapRule): string {
    switch (rule.kind) {
        case "stride":
            return `Start at ${rule.start}; clap every ${rule.every} beats.`
        case "gaps":
            return `Start at ${rule.start}; repeat gaps of ${rule.pattern.join(", ")}.`
        case "counter":
            return `Start at ${rule.start}; add ${rule.add ?? "claps"}, clap at ${rule.threshold ?? "beats"}, and subtract ${rule.subtract ?? "beats"}.`
        case "rounded":
            return `Place each clap at its calculated position, using ${rule.rounding} with offset ${rule.offset}.`
        case "pair":
            return `Join groups in rounds${rule.maxRounds === undefined ? " until finished" : `, up to ${rule.maxRounds} rounds`}.`
    }
}
