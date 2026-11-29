/**
 * The invent screen as it is stored on the device. Storage is untrusted: every
 * rule goes back through the engine's constructor, and anything else, including
 * saves from the old menu of named rules, is dropped.
 */
import {
    createVotingRule,
    type Draft,
    type DraftPart,
    mergeVotingReadings,
    tieBreaks,
    type VotingRule
} from "@/labs/fair-elections"
import type { Invent } from "./invent"

export type SavedInvent = {
    readonly way: Invent["way"]
    readonly text: string
    readonly draft: Draft
    /** The readings on screen, as plain rule data. Empty when there were none. */
    readonly readings: readonly Pick<VotingRule, "count" | "tieBreak">[]
    readonly picked?: number
}

export function saveInvent({ way, text, draft, words }: Invent): SavedInvent {
    if (words.kind !== "readings") return { way, text, draft, readings: [] }
    const readings = words.readings.map(({ rule }) => rule)
    return { way, text, draft, readings, picked: words.picked }
}

type Data = Record<string, unknown>

const record = (value: unknown): value is Data =>
    typeof value === "object" && value !== null && !Array.isArray(value)

const among = (value: unknown, allowed: readonly string[]) =>
    typeof value === "string" && allowed.includes(value)

const boxes = (value: unknown) =>
    Array.isArray(value) && value.length <= 8 && value.every((box) => typeof box === "string")

const removals = ["", "fewest-first", "most-last", "fewest-points", "loses-one-on-one"]

function validPart(part: unknown): part is DraftPart {
    if (!record(part)) return false
    if (part.kind === "points") return boxes(part.points)
    if (part.kind === "last-places") return true
    if (part.kind === "one-on-one") return among(part.need, ["", "most", "all"])
    return (
        part.kind === "rounds" &&
        among(part.remove, removals) &&
        boxes(part.points) &&
        among(part.until, ["", "majority", "one-left"])
    )
}

const validDraft = (draft: unknown): draft is Draft =>
    record(draft) &&
    among(draft.tieBreak, ["", ...tieBreaks]) &&
    Array.isArray(draft.parts) &&
    draft.parts.length <= 2 &&
    draft.parts.every(validPart)

export function restoreInvent(value: unknown): Invent | undefined {
    if (!record(value)) return
    const { way, text, draft, readings, picked } = value
    if (way !== "words" && way !== "steps") return
    if (typeof text !== "string" || !validDraft(draft)) return
    if (!Array.isArray(readings) || readings.length > 6) return
    const rules = readings.flatMap((reading) => {
        const made = createVotingRule(reading)
        return made.kind === "valid" ? [made.rule] : []
    })
    if (rules.length !== readings.length) return
    if (rules.length === 0) return { way, text, draft, words: { kind: "blank" } }
    const merged = mergeVotingReadings(rules)
    const chosen =
        typeof picked === "number" && Number.isInteger(picked) && merged[picked]
            ? picked
            : undefined
    return {
        way,
        text,
        draft,
        words: { kind: "readings", readings: merged, picked: chosen }
    }
}
