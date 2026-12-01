import type { ClapRule } from "./rule"

const counterLabel = (value: "claps" | "beats" | number | undefined, fallback: string) =>
    value === undefined
        ? fallback
        : value === "claps"
          ? "the number of claps"
          : value === "beats"
            ? "the number of beats"
            : String(value)

export function describeClapRule(rule: ClapRule): string {
    switch (rule.kind) {
        case "stride":
            return `Start on beat ${rule.start + 1}, then clap every ${rule.every} ${rule.every === 1 ? "beat" : "beats"}.`
        case "gaps":
            return `Start on beat ${rule.start + 1}, then space claps by ${rule.pattern.join(", ")} beats.`
        case "counter":
            return `Start a tally at ${rule.start}. Each beat add ${counterLabel(rule.add, "the number of claps")}; clap when it reaches ${counterLabel(rule.threshold, "the number of beats")} and take away ${counterLabel(rule.subtract, "the number of beats")}.`
        case "rounded": {
            const rounding =
                rule.rounding === "floor"
                    ? "rounded down"
                    : rule.rounding === "ceil"
                      ? "rounded up"
                      : "rounded to the nearest beat"
            const shift = rule.offset === 0 ? "" : ` shifted by ${rule.offset}`
            return `Place each clap at its share of the loop, ${rounding}${shift}.`
        }
        case "pair":
            return `Pair claps with rests in rounds${rule.maxRounds === undefined ? " until even" : `, up to ${rule.maxRounds} rounds`}.`
    }
}
