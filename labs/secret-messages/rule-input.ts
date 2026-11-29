/** Small checks for untrusted rule data. Each failure carries the sentence the learner reads. */
import type { DetailKey } from "./details"

export class Refusal {
    constructor(
        readonly reason: string,
        readonly detail?: DetailKey
    ) {}
}

export function refuse(reason: string, detail?: DetailKey): never {
    throw new Refusal(reason, detail)
}

const unreadable = "I couldn’t read that rule. Try saying it another way."

/** Unknown fields are refused: dropping one would run a different rule from the one meant. */
export function fields(input: unknown, allowed: readonly string[]): Record<string, unknown> {
    if (typeof input !== "object" || input === null || Array.isArray(input)) refuse(unreadable)
    if (Object.keys(input).some((key) => !allowed.includes(key))) refuse(unreadable)
    return input as Record<string, unknown>
}

export function kindOf(input: unknown): unknown {
    if (typeof input !== "object" || input === null) refuse(unreadable)
    return (input as { kind?: unknown }).kind
}

export function oneOf<T extends string>(value: unknown, options: readonly T[], detail?: DetailKey) {
    if (!options.includes(value as T)) refuse(unreadable, detail)
    return value as T
}

export function whole(value: unknown, reason: string, detail: DetailKey): number {
    if (!Number.isSafeInteger(value)) refuse(reason, detail)
    return value as number
}

export function within(
    value: unknown,
    { min, max }: { readonly min: number; readonly max: number },
    reason: string,
    detail: DetailKey
): number {
    const number = whole(value, reason, detail)
    if (number < min || number > max) refuse(reason, detail)
    return number
}

/** One to `max` letters A–Z, returned in capitals. */
export function word(value: unknown, max: number, reason: string, detail: DetailKey): string {
    if (typeof value !== "string" || value.length > max || !/^[A-Za-z]+$/.test(value)) {
        refuse(reason, detail)
    }
    return value.toUpperCase()
}

export { unreadable }
