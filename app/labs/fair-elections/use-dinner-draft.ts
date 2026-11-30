import { useSavedDraft } from "@/app/labs/shared/use-saved-draft"
import { type FairElectionsDraft, loadProgress, saveFairElectionsDraft } from "@/app/lib/progress"
import { firstEra } from "@/labs/fair-elections"
import type { Invent } from "./invent"
import { type CheckedRules, type SavedStage, saveInvent } from "./saved-draft"

const load = () => loadProgress().fairElections ?? null

export function useDinnerDraft(
    invent: Invent,
    stage: SavedStage,
    checked: CheckedRules | undefined,
    onResume: (draft: FairElectionsDraft | null) => void
) {
    useSavedDraft({
        load,
        onResume,
        save: saveFairElectionsDraft,
        output: {
            stage,
            era: firstEra,
            attempts: 0,
            invent: saveInvent(invent),
            checked
        }
    })
}
