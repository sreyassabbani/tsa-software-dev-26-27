/**
 * The by-hand way in: a learner's own procedure entered part by part. Every choice
 * starts empty, so the editor offers raw pieces and never a finished method.
 */
import type { Removal, Stop, TieBreak } from "./rule"

export type DraftPart =
    | { readonly kind: "points"; readonly points: readonly string[] }
    | { readonly kind: "last-places" }
    | { readonly kind: "one-on-one"; readonly need: "" | "most" | "all" }
    | {
          readonly kind: "rounds"
          readonly remove: "" | Removal["kind"]
          /** Used only when removal goes by points. */
          readonly points: readonly string[]
          readonly until: "" | Stop
      }

export type Draft = {
    readonly parts: readonly DraftPart[]
    readonly tieBreak: "" | TieBreak
}

export const emptyDraft: Draft = { parts: [], tieBreak: "" }

export const draftOptions: readonly { kind: DraftPart["kind"]; label: string }[] = [
    { kind: "points", label: "Give points by choice" },
    { kind: "last-places", label: "Count last choices" },
    { kind: "one-on-one", label: "Compare two places at a time" },
    { kind: "rounds", label: "Cross out a place and count again" }
]

/** Only incomplete pieces are offered for new rules; older saved last-place counts stay readable. */
export const authoringOptions = draftOptions.filter(({ kind }) => kind !== "last-places")

export function newPart(kind: DraftPart["kind"]): DraftPart {
    if (kind === "points") return { kind, points: [""] }
    if (kind === "one-on-one") return { kind, need: "" }
    if (kind === "rounds") return { kind, remove: "", points: [""], until: "" }
    return { kind }
}

// An empty box stays missing, so it is asked about instead of read as zero.
const numbers = (texts: readonly string[]) =>
    texts.map((text) => (text.trim() === "" ? null : Number(text)))

function countOf(part: DraftPart, next: unknown): unknown {
    if (part.kind === "points") return { kind: "points", points: numbers(part.points) }
    if (part.kind === "last-places") return { kind: "fewest-last" }
    if (part.kind === "one-on-one") {
        if (part.need === "most") return { kind: "one-on-one-wins" }
        if (part.need === "all") return { kind: "beats-everyone", otherwise: next }
        return null
    }
    const remove =
        part.remove === ""
            ? null
            : part.remove === "fewest-points"
              ? { kind: part.remove, points: numbers(part.points) }
              : { kind: part.remove }
    return { kind: "rounds", remove, until: part.until || null }
}

const needsAll = (part: DraftPart) => part.kind === "one-on-one" && part.need === "all"

export type DraftResult =
    | { readonly kind: "rule"; readonly input: unknown }
    | { readonly kind: "unused-part" }

/** The data `createVotingRule` checks. A second part is only a fallback. */
export function buildDraft({ parts, tieBreak }: Draft): DraftResult {
    const [first, second] = parts
    if (parts.length > (first && needsAll(first) ? 2 : 1)) return { kind: "unused-part" }
    const fallback = second ? countOf(second, null) : null
    const count = first ? countOf(first, fallback) : null
    return { kind: "rule", input: { count, tieBreak: tieBreak || null } }
}
