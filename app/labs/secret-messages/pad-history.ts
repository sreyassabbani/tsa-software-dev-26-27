import { USED_PADS_KEY } from "@/app/lib/progress"
import { type DraftStep, freshPad } from "./draft"

const STORAGE_KEY = USED_PADS_KEY
const MAX_STORED_PADS = 50

export function loadUsedPads(): readonly string[] {
    if (typeof window === "undefined") return []
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const parsed: unknown = JSON.parse(raw)
        return Array.isArray(parsed)
            ? parsed.filter((item): item is string => typeof item === "string")
            : []
    } catch {
        return []
    }
}

export function saveUsedPads(keys: readonly string[]): void {
    if (typeof window === "undefined") return
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(keys.slice(-MAX_STORED_PADS)))
    } catch {
        // Ignore storage quota/privacy-mode errors cleanly.
    }
}

export function recordUsedPads(
    existing: readonly string[],
    used: readonly string[]
): readonly string[] {
    const merged = [...new Set([...existing, ...used])].slice(-MAX_STORED_PADS)
    saveUsedPads(merged)
    return merged
}

export function clearUsedPads(): void {
    if (typeof window === "undefined") return
    try {
        window.localStorage.removeItem(STORAGE_KEY)
    } catch {
        // Ignore storage errors cleanly.
    }
}

export function nextUnusedPad(length: number, usedPads: readonly string[]): string {
    const used = new Set(usedPads)
    let candidate = freshPad(length)
    while (used.has(candidate)) {
        candidate = freshPad(length)
    }
    return candidate
}

/** Replaces any already-sent one-time pad step so a second message gets a fresh pad. */
export function refreshUsedPadSteps(
    steps: readonly DraftStep[],
    usedPads: readonly string[],
    messageLetters: number
): readonly DraftStep[] {
    const used = new Set(usedPads)
    return steps.map((step) =>
        step.kind === "one-time-pad" && used.has(step.key)
            ? { kind: "one-time-pad", key: nextUnusedPad(messageLetters, usedPads) }
            : step
    )
}

/**
 * The pads that count as already used for this attack. Sending the same
 * ciphertext on to a later era is still one message, not a second use of its
 * pad, so that attack leaves the invention's own pad out of the history.
 */
export function padsUsedBefore(
    history: readonly string[],
    steps: readonly DraftStep[],
    sameMessage: boolean
): readonly string[] {
    if (!sameMessage) return history
    const own = new Set(steps.flatMap((step) => (step.kind === "one-time-pad" ? [step.key] : [])))
    return history.filter((key) => !own.has(key))
}
