/** What a screen may ask the translator, checked the same way on both sides. */
import type { LabId } from "../../engine/translation"

export const maxSentence = 400

const labIds: readonly LabId[] = [
    "secret-messages",
    "torn-qr",
    "fair-elections",
    "clap-patterns",
    "treatment-comparison"
]

/** One spelling for every way of typing the same words, so they get the same answer. */
export function normalizeSentence(text: string): string {
    return text.toLowerCase().replace(/\s+/g, " ").trim()
}

export type RequestCheck =
    | {
          readonly kind: "valid"
          readonly lab: LabId
          readonly text: string
          readonly intent: "hint" | "translate"
      }
    | { readonly kind: "too-long" }
    | { readonly kind: "malformed" }

export function readRequest(body: unknown): RequestCheck {
    if (typeof body !== "object" || body === null) return { kind: "malformed" }
    const { lab, text, intent = "translate" } = body as Record<string, unknown>
    if (
        !labIds.includes(lab as LabId) ||
        typeof text !== "string" ||
        (intent !== "hint" && intent !== "translate") ||
        (intent === "translate" && text.trim() === "")
    ) {
        return { kind: "malformed" }
    }
    const trimmed = text.trim()
    if (trimmed.length > maxSentence) return { kind: "too-long" }
    return { kind: "valid", lab: lab as LabId, text: trimmed, intent }
}
