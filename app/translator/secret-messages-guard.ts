/**
 * A model must never fill in what the learner left out. Where that can be checked
 * against the learner's own words, it is checked here instead of trusted.
 */
import type { DetailKey } from "../../labs/secret-messages"

const chance = /random|dice|\bdie\b|\broll|coin|chance|\bhat\b|shuffl|\blist\b|made[ -]?up/i

type Guarded =
    | { readonly kind: "ok"; readonly reading: unknown; readonly usesPad: boolean }
    | { readonly kind: "invalid"; readonly detail: DetailKey }

/** Whether `letters` is one word of the text, or several neighboring words run together. */
export function saidByLearner(letters: string, text: string): boolean {
    const wanted = letters.toUpperCase()
    const words = text.toUpperCase().split(/[^A-Z]+/)
    return words.some((_, start) => {
        let joined = ""
        for (let i = start; i < words.length && joined.length < wanted.length; i++) {
            joined += words[i]
        }
        return joined === wanted
    })
}

const record = (value: unknown): Record<string, unknown> | undefined =>
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : undefined

export function guardReading(reading: unknown, text: string, madeKey: number): Guarded {
    const steps = record(reading)?.steps
    // Anything unreadable is left for the constructor to refuse.
    if (!Array.isArray(steps)) return { kind: "ok", reading, usesPad: false }
    let usesPad = false
    const checked: unknown[] = []
    for (const step of steps) {
        const amount = record(record(step)?.amount)
        if (amount?.kind === "keyword") {
            const { keyword } = amount
            if (typeof keyword === "string" && !saidByLearner(keyword, text)) {
                return { kind: "invalid", detail: "keyword" }
            }
        }
        if (amount?.kind === "pad") {
            // "A different amount for each letter" is not a random key.
            if (!chance.test(text)) return { kind: "invalid", detail: "each-amount" }
            usesPad = true
            const { key } = amount
            // Letters the learner never gave are replaced with fresh ones. Only the app
            // makes keys this long, and the browser must keep the one the server made.
            if (typeof key === "string" && key.length < madeKey && !saidByLearner(key, text)) {
                checked.push({ ...record(step), amount: { kind: "pad", key: null } })
                continue
            }
        }
        checked.push(step)
    }
    return { kind: "ok", reading: { ...record(reading), steps: checked }, usesPad }
}
