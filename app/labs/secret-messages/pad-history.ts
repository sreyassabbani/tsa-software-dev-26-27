import { USED_PADS_KEY } from "@/app/lib/progress"
import { alphabet, type Rule } from "@/labs/secret-messages"

const STORAGE_KEY = USED_PADS_KEY
const MAX_STORED_PADS = 50

/** Uniformly random letters from the platform's cryptographic source. */
export function freshPad(length: number): string {
    const letters: string[] = []
    const bytes = new Uint8Array(1)
    while (letters.length < length) {
        crypto.getRandomValues(bytes)
        const byte = bytes[0] as number
        // 234 is the largest multiple of 26 below 256; rejecting the rest keeps every letter equally likely.
        if (byte < 234) {
            letters.push(alphabet[byte % 26] as string)
        }
    }
    return letters.join("")
}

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

/**
 * The random letters that count as already used for this attack. Sending the same
 * scrambled message on to a later era is still one message, not a second use of
 * them, so that attack leaves the rule's own letters out of the history.
 */
export function padsUsedBefore(
    history: readonly string[],
    rule: Rule,
    sameMessage: boolean
): readonly string[] {
    if (!sameMessage) return history
    const own = new Set(
        rule.steps.flatMap((step) =>
            step.kind === "move" && step.amount.kind === "pad" ? [step.amount.key] : []
        )
    )
    return history.filter((key) => !own.has(key))
}
