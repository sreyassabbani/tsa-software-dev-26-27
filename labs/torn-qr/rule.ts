/**
 * The grammar a learner's own words are turned into: what gets sent for a 4-bit
 * message, built by a few steps applied in order. It is plain data, so it can be
 * stored, edited and written by a translator. It only becomes a `QrRule` through
 * `createQrRule`.
 */

export type CheckWhen = "odd" | "even"

export type QrStep =
    /** Every bit sent so far, `times` in a row before moving to the next. */
    | { readonly kind: "repeat"; readonly times: number }
    /** Everything sent so far again, until it has gone out `times` times in all. */
    | { readonly kind: "resend"; readonly times: number; readonly order: "same" | "backwards" }
    /**
     * One more bit: 1 when the chosen message bits (0 is the first) hold an odd, or
     * an even, number of 1s. One chosen bit makes it a copy or the opposite.
     */
    | { readonly kind: "check-bit"; readonly covers: readonly number[]; readonly when: CheckWhen }
    /** How many 1s the chosen message bits hold, as a binary number, biggest place first. */
    | { readonly kind: "count"; readonly covers: readonly number[] }
    /** One more bit that is 1 exactly for the listed messages: any rule over four bits. */
    | { readonly kind: "table-bit"; readonly ones: readonly string[] }

/** Whether the 4 message bits go out first, or only what the steps add. */
export type QrStart = "message" | "empty"

declare const checkedRule: unique symbol

/** A validated rule. The mark exists only for the type checker. */
export type QrRule = { readonly starts: QrStart; readonly steps: readonly QrStep[] } & {
    readonly [checkedRule]: true
}

export const qrLimits = {
    bits: 24,
    steps: 24,
    times: { min: 2, max: 5 }
} as const

/** How many binary digits it takes to write any count of 1s among `bits` bits. */
export function countWidth(bits: number): number {
    return bits.toString(2).length
}
