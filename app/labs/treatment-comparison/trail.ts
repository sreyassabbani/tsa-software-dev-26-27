import { createTreatmentRule, type TreatmentRule } from "@/labs/treatment-comparison"

export type CouldNotReadReason = "offline" | "no-model" | "named-method" | "unsupported"

export type TreatmentCard =
    | { kind: "opening"; sentence: string }
    | { kind: "writing"; sentence: string }
    | { kind: "ambiguity"; sentence: string; rules: readonly TreatmentRule[] }
    | { kind: "could-not-read"; sentence: string; reason?: CouldNotReadReason }
    | { kind: "read-back"; sentence: string; rule: TreatmentRule }
    | { kind: "snag"; rule: TreatmentRule; check: number }
    | { kind: "rerun" | "reveal" | "crops" | "pages"; rule: TreatmentRule }
export type TreatmentTrail = readonly [
    Extract<TreatmentCard, { kind: "opening" }>,
    ...TreatmentCard[]
]
export const storageKey = "reframe:treatment-comparison:v1"
export const firstTrail: TreatmentTrail = [{ kind: "opening", sentence: "" }]
export const activeCard = (trail: TreatmentTrail) => trail[trail.length - 1]
export function appendCard(trail: TreatmentTrail, card: TreatmentCard): TreatmentTrail {
    return [...trail, card]
}
export function serializeTrail(trail: TreatmentTrail): string {
    return JSON.stringify(trail)
}
export function parseTrail(raw: string | null): TreatmentTrail | undefined {
    if (!raw) return undefined
    try {
        const value: unknown = JSON.parse(raw)
        if (!Array.isArray(value) || !value.length) return undefined
        const cards: TreatmentCard[] = []
        for (const item of value) {
            if (!item || typeof item !== "object" || Array.isArray(item)) return undefined
            const c = item as Record<string, unknown>
            if (
                ["opening", "writing", "could-not-read"].includes(c.kind as string) &&
                typeof c.sentence === "string"
            ) {
                const reason =
                    c.kind === "could-not-read" &&
                    (c.reason === "offline" ||
                        c.reason === "no-model" ||
                        c.reason === "named-method" ||
                        c.reason === "unsupported")
                        ? c.reason
                        : undefined
                cards.push(
                    c.kind === "could-not-read" && reason
                        ? { kind: "could-not-read", sentence: c.sentence, reason }
                        : {
                              kind: c.kind as "opening" | "writing" | "could-not-read",
                              sentence: c.sentence
                          }
                )
            } else if (
                c.kind === "ambiguity" &&
                typeof c.sentence === "string" &&
                Array.isArray(c.rules)
            ) {
                const rules = c.rules.map(createTreatmentRule)
                if (rules.some((r) => r.kind === "invalid")) return undefined
                cards.push({
                    kind: "ambiguity",
                    sentence: c.sentence,
                    rules: rules.flatMap((r) => (r.kind === "valid" ? [r.rule] : []))
                })
            } else {
                const made = createTreatmentRule(c.rule)
                if (made.kind !== "valid") return undefined
                if (c.kind === "read-back" && typeof c.sentence === "string")
                    cards.push({ kind: c.kind, sentence: c.sentence, rule: made.rule })
                else if (c.kind === "snag" && Number.isInteger(c.check) && (c.check as number) >= 0)
                    cards.push({ kind: c.kind, check: c.check as number, rule: made.rule })
                else if (
                    c.kind === "rerun" ||
                    c.kind === "reveal" ||
                    c.kind === "crops" ||
                    c.kind === "pages"
                )
                    cards.push({ kind: c.kind, rule: made.rule })
                else return undefined
            }
        }
        return cards[0]?.kind === "opening" && cards.slice(1).every((c) => c.kind !== "opening")
            ? (cards as unknown as TreatmentTrail)
            : undefined
    } catch {
        return undefined
    }
}
