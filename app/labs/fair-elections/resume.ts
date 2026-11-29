/** Where a saved visit picks up. No verdict is stored: it is worked out again from the rule. */
import type { FairElectionsDraft } from "@/app/lib/progress"
import { type FlowState, startFlow } from "@/engine/flow"
import { recognize } from "@/engine/recognition"
import { arsenal, createInvention, type ElectionInvention, families } from "@/labs/fair-elections"
import { chosenRule, type Invent, startInvent } from "./invent"
import type { Found, Outcome } from "./judged"
import { restoreInvent } from "./saved"

export type Resumed = {
    readonly state: FlowState<Outcome, Found>
    readonly invent: Invent
    /** The invention on trial, when the visit resumes at its verdict. */
    readonly invention?: ElectionInvention
}

export function resume(draft: FairElectionsDraft): Resumed {
    const invent = restoreInvent(draft.invent) ?? startInvent
    const { stage, era, attempts } = draft
    if (stage === "opening") return { state: startFlow(era), invent }
    if (stage === "applying") return { state: { stage, attempts }, invent }
    const rule = chosenRule(invent)
    // An interrupted attack comes back as a rule still waiting to be sent.
    if ((stage !== "judged" && stage !== "revealing") || !rule) {
        return { state: { stage: "inventing", era, attempts }, invent }
    }
    const invention = createInvention(rule)
    const outcome = arsenal.attack(invention, era)
    const found = recognize(invention, families)
    return { state: { stage, era, attempts, outcome, found }, invent, invention }
}
