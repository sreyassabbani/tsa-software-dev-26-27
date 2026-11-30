/**
 * After a change, Snag tries every earlier try again on the new version. Each row
 * compares what a try did to the old note with what it does now. The "now" side
 * comes from running every technique on its own, so a try the full search skipped
 * after an earlier break still gets its own answer.
 */
import type { Outcome } from "@/app/labs/secret-messages/judge"

/** One earlier try as it ended: read by a technique, or not read in that year. */
export type Earlier =
    | { readonly kind: "read"; readonly era: number; readonly technique: string }
    | { readonly kind: "held"; readonly era: number }

export type Row = {
    /** A technique id, or nothing for "everything I had" in a year that held. */
    readonly technique?: string
    readonly era: number
    readonly before: boolean
    readonly now: boolean
}

export type Ending =
    | { readonly kind: "still"; readonly technique: string }
    | { readonly kind: "other" }
    | { readonly kind: "held-next"; readonly next: number }
    | { readonly kind: "held-last" }

export function earlierFrom(era: number, outcome: Outcome): Earlier {
    return outcome.kind === "broken"
        ? { kind: "read", era, technique: outcome.technique.id }
        : { kind: "held", era }
}

/**
 * `broke` holds every technique that reads the new version on its own;
 * `knownAt` says which technique ids existed in a year.
 */
export function replayRows(
    earlier: readonly Earlier[],
    broke: readonly string[],
    knownAt: (era: number) => readonly string[]
): readonly Row[] {
    const rows: Row[] = []
    for (const one of earlier) {
        const technique = one.kind === "read" ? one.technique : undefined
        if (rows.some((row) => row.technique === technique && row.era === one.era)) continue
        const now =
            technique === undefined
                ? knownAt(one.era).some((id) => broke.includes(id))
                : broke.includes(technique)
        rows.push({ technique, era: one.era, before: one.kind === "read", now })
    }
    return rows
}

export function replayEnding(earlier: readonly Earlier[], outcome: Outcome): Ending {
    if (outcome.kind === "survived") {
        const next = outcome.nextThreat
        return next ? { kind: "held-next", next: next.year } : { kind: "held-last" }
    }
    const id = outcome.technique.id
    const before = earlier.some((one) => one.kind === "read" && one.technique === id)
    return before ? { kind: "still", technique: id } : { kind: "other" }
}
