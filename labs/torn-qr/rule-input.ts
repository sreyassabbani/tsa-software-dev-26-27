/** Small checks for untrusted rule data. Each failure carries the sentence the learner reads. */
import type { QrDetailKey } from "./details"

export class Refusal {
    constructor(
        readonly reason: string,
        readonly detail?: QrDetailKey
    ) {}
}

export function refuse(reason: string, detail?: QrDetailKey): never {
    throw new Refusal(reason, detail)
}

export const unreadable = "I couldn’t read that rule. Try saying it another way."

/** Unknown fields are refused: dropping one would run a different rule from the one meant. */
export function fields(input: unknown, allowed: readonly string[]): Record<string, unknown> {
    if (typeof input !== "object" || input === null || Array.isArray(input)) refuse(unreadable)
    if (Object.keys(input).some((key) => !allowed.includes(key))) refuse(unreadable)
    return input as Record<string, unknown>
}

export function oneOf<T extends string>(
    value: unknown,
    options: readonly T[],
    detail?: QrDetailKey
): T {
    if (!options.includes(value as T)) refuse(unreadable, detail)
    return value as T
}

export function times(value: unknown, { min, max }: { min: number; max: number }): number {
    if (!Number.isSafeInteger(value) || (value as number) < min || (value as number) > max) {
        refuse(`Send it ${min} to ${max} times in all.`, "repeat-count")
    }
    return value as number
}

/** One to four different message bits, counted from 0, returned in order. */
export function covers(value: unknown): readonly number[] {
    const reason = "Each extra bit needs at least one of your 4 bits to look at."
    if (!Array.isArray(value) || value.length === 0 || value.length > 4) {
        refuse(reason, "which-bits")
    }
    if (value.some((i) => !Number.isInteger(i) || i < 0 || i > 3)) {
        refuse("An extra bit can only look at bits 1 to 4.", "which-bits")
    }
    if (new Set(value).size !== value.length) refuse("List each bit once.", "which-bits")
    return Object.freeze([...(value as number[])].sort((a, b) => a - b))
}
