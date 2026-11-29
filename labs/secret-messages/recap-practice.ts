import { publicCard } from "./story"

export const recapBadges = [
    ["✿", "Flower"],
    ["☄", "Comet"],
    ["☂", "Umbrella"],
    ["♞", "Knight"]
] as const

export type RecapBadge = (typeof recapBadges)[number][0]
export type RecapBadges = readonly [RecapBadge, RecapBadge]
export const draftBadges: RecapBadges = ["✿", "☄"]
export const recapEditions = [publicCard.badge, "♞"] as const
export const maxRecapReasonLength = 400

export type RecapDecision = {
    readonly reason: string
} & ({ readonly kind: "leave-out" } | { readonly kind: "share"; readonly badges: RecapBadges })

export type RecapPractice = readonly [RecapDecision] | readonly [RecapDecision, RecapDecision]

export function isRecapBadge(value: unknown): value is RecapBadge {
    return recapBadges.some(([badge]) => badge === value)
}

function isRecapDecision(value: unknown): value is RecapDecision {
    if (typeof value !== "object" || value === null || !("reason" in value) || !("kind" in value))
        return false
    if (
        typeof value.reason !== "string" ||
        !value.reason.trim() ||
        value.reason.length > maxRecapReasonLength
    )
        return false
    if (value.kind === "leave-out") return true
    return (
        value.kind === "share" &&
        "badges" in value &&
        Array.isArray(value.badges) &&
        value.badges.length === 2 &&
        value.badges.every(isRecapBadge)
    )
}

export function readRecapPractice(value: unknown): RecapPractice | undefined {
    if (!Array.isArray(value)) return undefined
    const [first, second] = value
    if (!isRecapDecision(first)) return undefined
    if (value.length === 1) return [first]
    if (value.length === 2 && isRecapDecision(second)) return [first, second]
    return undefined
}

export function recordRecapDecision(
    saved: RecapPractice | undefined,
    edition: 0 | 1,
    decision: RecapDecision
): RecapPractice | undefined {
    if ((saved?.length ?? 0) !== edition || !isRecapDecision(decision)) return saved
    return saved ? [saved[0], decision] : [decision]
}

export function nameRecapBadge(badge: RecapBadge): string {
    return recapBadges.find(([symbol]) => symbol === badge)?.[1] ?? badge
}
