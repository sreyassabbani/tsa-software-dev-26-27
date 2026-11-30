import { useSavedDraft as useLabSavedDraft } from "@/app/labs/shared/use-saved-draft"
import {
    loadProgress,
    type ShorterMessagesDraft,
    saveShorterMessagesDraft
} from "@/app/lib/progress"
import type { FlowState } from "@/engine/flow"
import { type CodeTable, firstEra } from "@/labs/shorter-messages"
import type { CompressionFound, CompressionOutcome } from "@/labs/shorter-messages/verdict"

const loadShorterMessages = () => loadProgress().shorterMessages

/**
 * Reads the saved draft once, then saves every change. Nothing is written until the read has
 * happened, so loading can't replace the draft with a blank one. `onResume` must be stable.
 */
export function useSavedDraft(
    state: FlowState<CompressionOutcome, CompressionFound>,
    table: CodeTable,
    revealPlayed: boolean,
    onResume: (draft: ShorterMessagesDraft) => void
): void {
    useLabSavedDraft({
        load: loadShorterMessages,
        onResume,
        save: saveShorterMessagesDraft,
        output:
            state.stage === "finished"
                ? undefined
                : {
                      stage: state.stage === "attacking" ? "inventing" : state.stage,
                      era: "era" in state ? state.era : firstEra,
                      attempts: "attempts" in state ? state.attempts : 0,
                      table,
                      revealPlayed
                  }
    })
}
