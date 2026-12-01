import type { LabId } from "../../engine/translation"
import { isClarification } from "./hint-labs"

export type HintSpan = {
    readonly kind: "understood" | "unclear"
    readonly start: number
    readonly end: number
}

export type HintReply = {
    readonly understood: readonly string[]
    readonly unclear: readonly string[]
} & ({ readonly kind: "hint"; readonly hint: string } | { readonly kind: "fallback" })

const spanKeys = ["understood", "unclear"] as const
export const noHint: HintReply = { kind: "fallback", understood: [], unclear: [] }

export function hintSpans(reply: HintReply, sentence: string): readonly HintSpan[] {
    return spanKeys
        .flatMap((kind) =>
            reply[kind].map((quote) => {
                const start = sentence.indexOf(quote)
                return { kind, start, end: start + quote.length }
            })
        )
        .sort((a, b) => a.start - b.start)
}

/** The server, browser and saved card all check the words against the submitted sentence. */
export function readHint(lab: LabId, value: unknown, sentence: string): HintReply {
    if (!value || typeof value !== "object" || Array.isArray(value)) return noHint
    const { hint, kind, understood, unclear } = value as Record<string, unknown>
    const spans: Record<HintSpan["kind"], string[]> = { understood: [], unclear: [] }
    const taken: HintSpan[] = []
    let valid = true
    // If both labels claim the same span, preserve the one showing where to look.
    for (const [label, quotes] of [
        ["unclear", unclear],
        ["understood", understood]
    ] as const) {
        if (!Array.isArray(quotes)) {
            valid = false
            continue
        }
        if (quotes.length > 4) valid = false
        for (const quote of quotes.slice(0, 4)) {
            if (typeof quote !== "string" || !quote.trim() || quote.trim() !== quote) {
                valid = false
                continue
            }
            const start = sentence.indexOf(quote)
            const end = start + quote.length
            if (
                start < 0 ||
                sentence.indexOf(quote, start + 1) >= 0 ||
                taken.some((span) => span.start < end && start < span.end)
            ) {
                valid = false
                continue
            }
            taken.push({ kind: label, start, end })
            spans[label].push(quote)
        }
    }
    if (
        valid &&
        (kind === undefined || kind === "hint") &&
        typeof hint === "string" &&
        hint.length <= 180 &&
        hint.split(/\s+/u).length <= 24 &&
        isClarification(lab, hint, sentence)
    ) {
        return { kind: "hint", hint, ...spans }
    }
    return { kind: "fallback", ...spans }
}
