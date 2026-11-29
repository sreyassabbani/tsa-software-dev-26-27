/**
 * The cipher as the learner is still building it. It differs from the engine's
 * `CipherStep` only where a phone needs it to: letters are swapped pair by
 * pair instead of typing a 26-letter alphabet, and the pad is generated here,
 * at the edge, because the engine never touches real randomness.
 */
import { alphabet, type CipherStep, type HomophonicSpread } from "@/labs/secret-messages"

export type DraftStep =
    | { readonly kind: "shift"; readonly by: number }
    | { readonly kind: "substitution"; readonly pairs: readonly (readonly [string, string])[] }
    | { readonly kind: "repeating-key"; readonly keyword: string }
    | { readonly kind: "autokey"; readonly keyword: string }
    | { readonly kind: "transposition"; readonly columns: number }
    | { readonly kind: "decoys"; readonly every: number; readonly letters: string }
    | { readonly kind: "homophonic"; readonly spread: HomophonicSpread }
    | { readonly kind: "one-time-pad"; readonly key: string }

export type StepKind = DraftStep["kind"]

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

export function newStep(kind: StepKind, messageLetters: number): DraftStep {
    switch (kind) {
        case "shift":
            return { kind, by: 3 }
        case "substitution":
            return { kind, pairs: [] }
        case "repeating-key":
        case "autokey":
            return { kind, keyword: "" }
        case "transposition":
            return { kind, columns: 4 }
        case "decoys":
            return { kind, every: 3, letters: "X" }
        case "homophonic":
            return { kind, spread: "balanced" }
        case "one-time-pad":
            return { kind, key: freshPad(messageLetters) }
    }
}

/** Swapping A and E means A becomes E and E becomes A. */
export function mappingFromPairs(pairs: readonly (readonly [string, string])[]): string {
    const mapping = [...alphabet]
    for (const [a, b] of pairs) {
        mapping[alphabet.indexOf(a)] = b
        mapping[alphabet.indexOf(b)] = a
    }
    return mapping.join("")
}

export function toCipherStep(step: DraftStep): CipherStep {
    return step.kind === "substitution"
        ? { kind: "substitution", mapping: mappingFromPairs(step.pairs) }
        : step
}

/** Re-inserts spaces and punctuation so ciphertext reads in the message's shape. */
export function inLayout(text: string, letters: string): string {
    let index = 0
    return text.replace(/[a-zA-Z]/g, () => letters[index++] ?? "")
}

/** Shapes ciphertext for display: keeps two-digit symbol runs, groups altered lengths, or keeps punctuation. */
export function formatCipherPreview(text: string, ciphertext: string): string {
    if (ciphertext.includes(" ")) return ciphertext
    const letterCount = text.replace(/[^a-zA-Z]/g, "").length
    if (ciphertext.length !== letterCount) {
        return ciphertext.replace(/(.{5})/g, "$1 ").trimEnd()
    }
    return inLayout(text, ciphertext)
}
