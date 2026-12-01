import type { AssignmentRule } from "./assignment"

export type TreatmentRule = AssignmentRule
export type TreatmentDetail = "separate" | "order" | "positions"
export const treatmentDetailKeys = ["separate", "order", "positions"] as const

/** Validate untrusted readings without choosing any missing learner decisions. */
export function createTreatmentRule(
    input: unknown
):
    | { readonly kind: "valid"; readonly rule: TreatmentRule }
    | { readonly kind: "invalid"; readonly detail?: TreatmentDetail } {
    if (!input || typeof input !== "object" || Array.isArray(input)) return { kind: "invalid" }
    const data = input as Record<string, unknown>
    if (Object.keys(data).some((key) => !["separate", "order", "positions"].includes(key)))
        return { kind: "invalid" }
    if (typeof data.separate !== "boolean") return { kind: "invalid", detail: "separate" }
    if (!["arrival", "reverse", "shuffle", "id", "category"].includes(data.order as string))
        return { kind: "invalid", detail: "order" }
    if (!Array.isArray(data.positions) || data.positions.length === 0)
        return { kind: "invalid", detail: "positions" }
    if (
        data.positions.length > 64 ||
        data.positions.some((n) => !Number.isInteger(n) || n < 0 || n >= 64) ||
        new Set(data.positions).size !== data.positions.length
    )
        return { kind: "invalid", detail: "positions" }
    return {
        kind: "valid",
        rule: Object.freeze({
            separate: data.separate,
            order: data.order as TreatmentRule["order"],
            positions: Object.freeze([...data.positions] as number[])
        })
    }
}
