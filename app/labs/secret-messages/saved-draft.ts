/**
 * What is kept on the device between visits, and how a visit resumes from it.
 * An interrupted attack resumes before it, and a result screen only comes back
 * beside the verdict that was stored for it.
 */
import { type FlowState, startFlow } from "@/engine/flow"
import type { InventDraft, Sent } from "./draft"
import type { Found, Judgement, Outcome } from "./judge"

export type SavedStage = "opening" | "inventing" | "attacking" | "judged" | "revealing" | "applying"

export type TelegramDraft = {
    readonly stage: SavedStage
    readonly era: number
    readonly attempts: number
    readonly invent: InventDraft
    /** The last rule that was broken. */
    readonly last?: Sent
    readonly messageText?: string
    readonly judged?: Extract<Judgement, { kind: "judged" }>
    readonly revealPlayed?: boolean
}

export function resume(saved: TelegramDraft): FlowState<Outcome, Found> {
    const { stage, era, attempts, judged } = saved
    if (stage === "opening") return startFlow(era)
    if (stage === "applying") return { stage, attempts }
    if ((stage === "judged" || stage === "revealing") && judged) {
        const { outcome, found } = judged
        return { stage, era, attempts, outcome, found }
    }
    return { stage: "inventing", era, attempts }
}
