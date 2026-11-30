/**
 * Reads a saved draft back from untrusted storage. Every rule goes through the
 * engine's constructor again. Anything unreadable, including drafts saved by the
 * old menu of named rules, drops the whole draft.
 */
import { LAB_DRAFT_STAGES } from "@/app/labs/shared/saved-stage"
import {
    createVotingRule,
    type Draft,
    type DraftPart,
    mergeVotingReadings,
    tieBreaks,
    type VotingRule
} from "@/labs/fair-elections"
import type { Invent } from "./invent"
import { restoreTrail } from "./read-trail"
import { type CheckedRules, type FairElectionsDraft, isEra, type SavedStage } from "./saved-draft"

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

function restoreInvent(value: unknown): Invent | undefined {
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

const stages: readonly SavedStage[] = LAB_DRAFT_STAGES

export type ReadDraft = {
    readonly saved: FairElectionsDraft
    /** The saved invent screen, rebuilt with validated rules. */
    readonly invent: Invent
}

function restoreVoteRules(value: unknown): readonly VotingRule[] | undefined {
    if (!Array.isArray(value)) return
    const checked = value.map(createVotingRule)
    if (checked.every((result) => result.kind === "valid")) {
        return checked.map(({ rule }) => rule)
    }
}

function restoreChecked(value: unknown): CheckedRules | undefined {
    if (!record(value)) return
    const { entryWords } = value
    if (entryWords !== undefined && typeof entryWords !== "string") return
    const first = createVotingRule(value.first)
    const latest = createVotingRule(value.latest)
    if (first.kind === "valid" && latest.kind === "valid") {
        return {
            first: first.rule,
            latest: latest.rule,
            entryWords,
            voteRules: restoreVoteRules(value.voteRules)
        }
    }
}

export function readDraft(value: unknown): ReadDraft | undefined {
    if (!record(value)) return
    const { stage, era, attempts, revealPlayed } = value
    const invent = restoreInvent(value.invent)
    if (!invent || !stages.includes(stage as SavedStage) || !isEra(era)) return
    if (!Number.isSafeInteger(attempts) || (attempts as number) < 0) return
    if (revealPlayed !== undefined && typeof revealPlayed !== "boolean") return
    const checked = restoreChecked(value.checked)
    const trail = restoreTrail(value.trail, validDraft)
    const entryWords = typeof value.entryWords === "string" ? value.entryWords : undefined
    const trailId = typeof value.trailId === "string" ? value.trailId : undefined
    const recordRunId = typeof value.recordRunId === "string" ? value.recordRunId : undefined
    return {
        saved: {
            ...(value as FairElectionsDraft),
            checked,
            trail,
            entryWords,
            trailId,
            recordRunId
        },
        invent
    }
}

export const readFairElectionsDraft = (value: unknown): FairElectionsDraft | undefined =>
    readDraft(value)?.saved
