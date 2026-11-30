import { useCallback } from "react"
import { useSavedDraft as useLabSavedDraft } from "@/app/labs/shared/use-saved-draft"
import { loadProgress, saveTornQrDraft } from "@/app/lib/progress"
import type { FlowState } from "@/engine/flow"
import { firstEra, type QrInvention } from "@/labs/torn-qr"
import type { InventDraft } from "./invent-state"
import type { Found, Outcome } from "./judged"
import { type Resumed, resume, type TornQrDraft } from "./saved-draft"

const loadTornQr = () => loadProgress().tornQr

/**
 * Reads the saved draft once, then saves every change. Nothing is written until the read
 * has happened, so loading can't replace the draft with a blank one. `onResume` must be stable.
 */
export function useSavedDraft(
    {
        state,
        draft,
        invention,
        revealPlayed
    }: {
        state: FlowState<Outcome, Found>
        draft: InventDraft
        invention: QrInvention | undefined
        revealPlayed: boolean
    },
    onResume: (saved: TornQrDraft, resumed: Resumed) => void
): void {
    const handleResume = useCallback(
        (saved: TornQrDraft) => onResume(saved, resume(saved)),
        [onResume]
    )
    const attacking = state.stage === "attacking"
    useLabSavedDraft({
        load: loadTornQr,
        onResume: handleResume,
        save: saveTornQrDraft,
        output:
            state.stage === "finished"
                ? undefined
                : {
                      stage: attacking ? "inventing" : state.stage,
                      era: "era" in state ? state.era : firstEra,
                      attempts: "attempts" in state ? state.attempts : 0,
                      invent: draft,
                      // A verdict still on its way hasn't been seen.
                      sent: attacking ? undefined : invention?.rule,
                      revealPlayed
                  }
    })
}
