import { type ClapRule, createClapRule, type UnevenWindows } from "@/labs/clap-patterns"

export type ClapCard =
    | { kind: "opening"; pattern: readonly boolean[] }
    | { kind: "writing"; sentence: string }
    | { kind: "reading"; sentence: string; rule: ClapRule }
    | { kind: "snag"; rule: ClapRule; pattern: readonly boolean[]; windows: UnevenWindows }
    | { kind: "reveal" | "life"; rule: ClapRule }
export type ClapTrail = readonly [ClapCard, ...ClapCard[]]
export const storageKey = "reframe:clap-patterns:v1"
export const firstCard: ClapCard = { kind: "opening", pattern: Array(8).fill(false) }
export const appendCard = (trail: ClapTrail, card: ClapCard): ClapTrail => [...trail, card]
export const activeCard = (trail: ClapTrail): ClapCard => trail[trail.length - 1] ?? trail[0]
export const saveTrail = (trail: ClapTrail): string => JSON.stringify(trail)
export function loadTrail(raw: string): ClapTrail | undefined {
    try {
        const value: unknown = JSON.parse(raw)
        if (!Array.isArray(value) || !value.length || value[0]?.kind !== "opening") return
        const cards: ClapCard[] = []
        for (const item of value) {
            if (!item || typeof item !== "object") return
            const pattern = item.pattern
            const validPattern =
                Array.isArray(pattern) &&
                pattern.length > 0 &&
                pattern.length <= 16 &&
                pattern.every((x: unknown) => typeof x === "boolean")
            if (item.kind === "opening" && validPattern) cards.push({ kind: "opening", pattern })
            else if (item.kind === "writing" && typeof item.sentence === "string")
                cards.push({ kind: "writing", sentence: item.sentence })
            else {
                const made = createClapRule(item.rule)
                if (made.kind !== "valid") return
                if (item.kind === "reading" && typeof item.sentence === "string")
                    cards.push({ kind: "reading", sentence: item.sentence, rule: made.rule })
                else if (item.kind === "reveal" || item.kind === "life")
                    cards.push({ kind: item.kind, rule: made.rule })
                else if (item.kind === "snag" && validPattern) {
                    const w = item.windows
                    const validWindow = (x: unknown) =>
                        typeof x === "object" &&
                        x !== null &&
                        Number.isInteger((x as UnevenWindows["first"]).start) &&
                        Number.isInteger((x as UnevenWindows["first"]).count) &&
                        (x as UnevenWindows["first"]).start >= 0 &&
                        (x as UnevenWindows["first"]).start < pattern.length &&
                        (x as UnevenWindows["first"]).count >= 0 &&
                        (x as UnevenWindows["first"]).count <= w?.length
                    if (
                        !w ||
                        !Number.isInteger(w.length) ||
                        w.length < 1 ||
                        w.length >= pattern.length ||
                        !validWindow(w.first) ||
                        !validWindow(w.second)
                    )
                        return
                    cards.push({ kind: "snag", rule: made.rule, pattern, windows: w })
                } else return
            }
        }
        return cards as [ClapCard, ...ClapCard[]]
    } catch {
        return
    }
}
