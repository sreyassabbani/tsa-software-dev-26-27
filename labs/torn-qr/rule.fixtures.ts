/** Test helpers: rules built only through the validating constructor. */
import type { QrRule } from "./rule"
import { createQrRule } from "./rule-create"

export function rule(starts: "message" | "empty", ...steps: unknown[]): QrRule {
    const made = createQrRule({ starts, steps })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}

export const extend = (...steps: unknown[]) => rule("message", ...steps)
export const repeat = (times: number) => ({ kind: "repeat", times })
export const resend = (times: number, order = "same") => ({ kind: "resend", times, order })
/** Bits are counted from 0, as in the grammar. */
export const check = (covers: number[], when = "odd") => ({ kind: "check-bit", covers, when })
export const count = (covers = [0, 1, 2, 3]) => ({ kind: "count", covers })
export const table = (...ones: string[]) => ({ kind: "table-bit", ones })

export const threeChecks = [check([0, 1, 3]), check([0, 2, 3]), check([1, 2, 3])]
