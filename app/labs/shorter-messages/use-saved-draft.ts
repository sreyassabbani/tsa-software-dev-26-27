import { useEffect, useState } from "react"
import {
    loadProgress,
    type ShorterMessagesDraft,
    saveShorterMessagesDraft
} from "@/app/lib/progress"
import type { FlowState } from "@/engine/flow"
import { type CodeTable, firstEra } from "@/labs/shorter-messages"
import type { CompressionFound, CompressionOutcome } from "@/labs/shorter-messages/verdict"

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
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const draft = loadProgress().shorterMessages
        if (draft) onResume(draft)
        setReady(true)
    }, [onResume])

    useEffect(() => {
        if (!ready || state.stage === "finished") return
        saveShorterMessagesDraft({
            stage: state.stage === "attacking" ? "inventing" : state.stage,
            era: "era" in state ? state.era : firstEra,
            attempts: "attempts" in state ? state.attempts : 0,
            table,
            revealPlayed
        })
    }, [ready, state, table, revealPlayed])
}
