/**
 * What is kept on the device between visits, and how a visit resumes from it. Only
 * the learner's input and place are saved. A verdict is never stored: a judged
 * screen is worked out again from the saved rule, and an interrupted attack
 * resumes before it.
 */
import type { AttackOutcome } from "@/engine/adversary"
import { type FlowState, startFlow } from "@/engine/flow"
import { type Recognition, recognize } from "@/engine/recognition"
import {
    arsenal,
    createInvention,
    type Draft,
    type ElectionInvention,
    families,
    firstEra,
    type ParadoxEvidence,
    type VotingRule
} from "@/labs/fair-elections"
import { chosenRule, type Invent } from "./invent"
import type { DinnerTrail } from "./trail"

type Found = Recognition<ElectionInvention>
type Outcome = AttackOutcome<ElectionInvention, ParadoxEvidence>

export type SavedStage = "opening" | "inventing" | "attacking" | "judged" | "revealing" | "applying"

export type SavedInvent = {
    readonly way: Invent["way"]
    readonly text: string
    readonly draft: Draft
    /** The readings on screen, as plain rule data. Empty when there were none. */
    readonly readings: readonly Pick<VotingRule, "count" | "tieBreak">[]
    readonly picked?: number
}

export type FairElectionsDraft = {
    readonly stage: SavedStage
    readonly era: number
    readonly attempts: number
    readonly invent: SavedInvent
    readonly revealPlayed?: boolean
    readonly checked?: CheckedRules
    readonly trail?: DinnerTrail
    readonly entryWords?: string
    readonly trailId?: string
    readonly recordRunId?: string
}

export type CheckedRules = {
    readonly first: VotingRule
    readonly latest: VotingRule
    readonly entryWords?: string
    /** The rule that led to each set of votes, in the order they were seen. */
    readonly voteRules?: readonly VotingRule[]
}

export function saveInvent({ way, text, draft, words }: Invent): SavedInvent {
    if (words.kind !== "readings") return { way, text, draft, readings: [] }
    const readings = words.readings.map(({ rule }) => rule)
    return { way, text, draft, readings, picked: words.picked }
}

export type Resumed = {
    readonly state: FlowState<Outcome, Found>
    /** The invention on trial, when the visit resumes at its verdict. */
    readonly invention?: ElectionInvention
}

export function resume({ stage, era, attempts }: FairElectionsDraft, invent: Invent): Resumed {
    if (stage === "opening") return { state: startFlow(era) }
    if (stage === "applying") return { state: { stage, attempts } }
    const rule = chosenRule(invent)
    // An interrupted attack comes back as a rule still waiting to be sent.
    if ((stage !== "judged" && stage !== "revealing") || !rule) {
        return { state: { stage: "inventing", era, attempts } }
    }
    const invention = createInvention(rule)
    const outcome = arsenal.attack(invention, era)
    const found = recognize(invention, families)
    return { state: { stage, era, attempts, outcome, found }, invention }
}

/** The years the adversary can be in. */
export function isEra(era: unknown): boolean {
    return era === firstEra || arsenal.techniques.some(({ year }) => year === era)
}
