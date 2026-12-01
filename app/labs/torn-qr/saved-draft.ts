/**
 * What is kept on the device between visits, and how a visit resumes from it. Only
 * the learner's input and place are saved. A verdict is never stored: a judged
 * screen is worked out again from the saved rule, and an interrupted attack
 * resumes before it.
 */
import type { AttackOutcome } from "@/engine/adversary"
import { type FlowState, startFlow } from "@/engine/flow"
import { type Recognition, recognize } from "@/engine/recognition"
import { arsenal, type FlipEvidence, families, firstEra } from "@/labs/torn-qr"
import { createInvention, type QrInvention } from "@/labs/torn-qr/invention"
import { behaviorOf } from "@/labs/torn-qr/readings"
import type { QrRule } from "@/labs/torn-qr/rule"
import type { InventDraft } from "./invent-state"

type Outcome = AttackOutcome<QrInvention, FlipEvidence>
type Found = Recognition<QrInvention>

export type SavedStage = "opening" | "inventing" | "attacking" | "judged" | "revealing" | "applying"

export type TornQrDraft = {
    readonly stage: SavedStage
    readonly era: number
    readonly attempts: number
    readonly invent: InventDraft
    /** The rule whose verdict the learner has seen. */
    readonly sent?: QrRule
    readonly revealPlayed?: boolean
}

export type Resumed = {
    readonly state: FlowState<Outcome, Found>
    readonly invention?: QrInvention
}

export function resume(saved: TornQrDraft): Resumed {
    const { stage, era, attempts, invent, sent } = saved
    const made = sent ? createInvention(sent) : undefined
    const invention = made?.kind === "valid" ? made.invention : undefined
    const inventing: Resumed = { state: { stage: "inventing", era, attempts }, invention }
    if (stage === "opening") return { state: startFlow(era) }
    if (stage === "inventing") return inventing
    // The rule was being attacked, so nothing about it has been seen yet.
    if (stage === "attacking") return { state: inventing.state }
    // Later screens show "yours" from the draft, so it must still be the rule that was sent.
    const { shown } = invent
    if (!invention || shown.kind !== "chosen") return inventing
    if (behaviorOf(shown.rule) !== behaviorOf(invention.rule)) return inventing
    if (stage === "applying") return { state: { stage, attempts }, invention }
    const outcome = arsenal.attack(invention, era)
    const found = recognize(invention, families)
    return { state: { stage, era, attempts, outcome, found }, invention }
}

/** The years the adversary can be in. */
export function isEra(era: unknown): boolean {
    return era === firstEra || arsenal.techniques.some(({ year }) => year === era)
}
