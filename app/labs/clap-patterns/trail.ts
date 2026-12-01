import { type ClapRule, createClapRule, rerunChecks } from "@/labs/clap-patterns"

export type CouldNotReadReason = "offline" | "no-model" | "named-method" | "unsupported"

export type ClapCard =
    | { kind: "opening"; pattern: readonly boolean[] }
    | { kind: "writing"; sentence: string }
    | { kind: "reading"; sentence: string; rule: ClapRule }
    | { kind: "ambiguity"; sentence: string; readings: readonly ClapRule[] }
    | { kind: "could-not-read"; sentence: string; reason?: CouldNotReadReason }
    | { kind: "snag"; rule: ClapRule; year: 1965 | 2003 }
    | { kind: "reveal" | "life"; rule: ClapRule }
export type ClapTrail = readonly [ClapCard, ...ClapCard[]]
export const storageKey = "reframe:clap-patterns:v1"
export const firstCard: ClapCard = { kind: "opening", pattern: Array(8).fill(false) }
export const appendCard = (trail: ClapTrail, card: ClapCard): ClapTrail => [...trail, card]
export const activeCard = (trail: ClapTrail): ClapCard => trail[trail.length - 1] ?? trail[0]
export const saveTrail = (trail: ClapTrail): string => JSON.stringify(trail)
export const snagChecks = (card: Extract<ClapCard, { kind: "snag" }>) =>
    rerunChecks(card.rule, card.year)
export function loadTrail(raw: string): ClapTrail | undefined {
    try {
        const value: unknown = JSON.parse(raw)
        if (!Array.isArray(value) || !value.length || value[0]?.kind !== "opening") return
        const cards: ClapCard[] = []
        for (const item of value) {
            if (!item || typeof item !== "object") return
            if (item.kind === "opening") {
                if (
                    !Array.isArray(item.pattern) ||
                    item.pattern.length !== 8 ||
                    !item.pattern.every((x: unknown) => typeof x === "boolean")
                )
                    return
                cards.push({ kind: "opening", pattern: item.pattern })
            } else if (
                (item.kind === "writing" || item.kind === "could-not-read") &&
                typeof item.sentence === "string"
            ) {
                const reason =
                    item.kind === "could-not-read" &&
                    (item.reason === "offline" ||
                        item.reason === "no-model" ||
                        item.reason === "named-method" ||
                        item.reason === "unsupported")
                        ? item.reason
                        : undefined
                cards.push(
                    item.kind === "could-not-read" && reason
                        ? { kind: item.kind, sentence: item.sentence, reason }
                        : { kind: item.kind, sentence: item.sentence }
                )
            } else if (
                item.kind === "ambiguity" &&
                typeof item.sentence === "string" &&
                Array.isArray(item.readings) &&
                item.readings.length >= 2 &&
                item.readings.length <= 6
            ) {
                const readings = (item.readings as unknown[]).map(createClapRule)
                if (readings.some((r) => r.kind !== "valid")) return
                cards.push({
                    kind: "ambiguity",
                    sentence: item.sentence,
                    readings: readings.flatMap((r) => (r.kind === "valid" ? [r.rule] : []))
                })
            } else {
                const made = createClapRule(item.rule)
                if (made.kind !== "valid") return
                if (item.kind === "reading" && typeof item.sentence === "string")
                    cards.push({ kind: "reading", sentence: item.sentence, rule: made.rule })
                else if (item.kind === "reveal" || item.kind === "life")
                    cards.push({ kind: item.kind, rule: made.rule })
                else if (item.kind === "snag" && (item.year === 1965 || item.year === 2003))
                    cards.push({ kind: "snag", rule: made.rule, year: item.year })
                else return
            }
        }
        return cards as [ClapCard, ...ClapCard[]]
    } catch {
        return
    }
}
