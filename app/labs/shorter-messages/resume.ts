import type { ShorterMessagesDraft } from "@/app/lib/progress"
import { type FlowState, startFlow } from "@/engine/flow"
import type { CompressionInvention } from "@/labs/shorter-messages"
import {
    type CompressionFound,
    type CompressionOutcome,
    judge
} from "@/labs/shorter-messages/verdict"

export type Resumed = {
    state: FlowState<CompressionOutcome, CompressionFound>
    invention?: CompressionInvention
    pending?: { outcome: CompressionOutcome; found: CompressionFound }
}

/** Where a saved draft picks up. Incomplete input and interrupted attacks resume in the workbench. */
export function resumeDraft(draft: ShorterMessagesDraft): Resumed {
    if (draft.stage === "opening") return { state: startFlow(draft.era) }
    if (draft.stage === "applying") {
        return { state: { stage: "applying", attempts: draft.attempts } }
    }
    const verdict = judge(draft.table, draft.era)
    if ((draft.stage === "judged" || draft.stage === "revealing") && verdict.kind === "judged") {
        const { outcome, found } = verdict
        const { era, attempts } = draft
        return {
            invention: verdict.invention,
            pending: { outcome, found },
            state:
                draft.stage === "revealing"
                    ? { stage: "revealing", era, attempts, outcome, found }
                    : { stage: "judged", era, attempts, outcome, found }
        }
    }
    return { state: { stage: "inventing", era: draft.era, attempts: draft.attempts } }
}
