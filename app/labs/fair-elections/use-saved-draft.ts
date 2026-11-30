import { useEffect, useState } from "react"
import { type FairElectionsDraft, loadProgress, saveFairElectionsDraft } from "@/app/lib/progress"
import type { FlowState } from "@/engine/flow"
import { firstEra } from "@/labs/fair-elections"
import type { Invent } from "./invent"
import type { Found, Outcome } from "./judged"
import { saveInvent } from "./saved-draft"

/**
 * Reads the saved draft once, then saves every change. Nothing is written until the read
 * has happened, so loading can't replace the draft with a blank one. `onResume` must be stable.
 */
export function useSavedDraft(
    state: FlowState<Outcome, Found>,
    invent: Invent,
    revealPlayed: boolean,
    onResume: (draft: FairElectionsDraft) => void
): void {
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const draft = loadProgress().fairElections
        if (draft) onResume(draft)
        setReady(true)
    }, [onResume])

    useEffect(() => {
        if (!ready || state.stage === "finished") return
        saveFairElectionsDraft({
            stage: state.stage,
            era: "era" in state ? state.era : firstEra,
            attempts: state.stage === "opening" ? 0 : state.attempts,
            invent: saveInvent(invent),
            revealPlayed
        })
    }, [ready, state, invent, revealPlayed])
}
