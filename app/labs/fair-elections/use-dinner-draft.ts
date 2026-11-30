import { useSavedDraft } from "@/app/labs/shared/use-saved-draft"
import { type FairElectionsDraft, loadProgress, saveFairElectionsDraft } from "@/app/lib/progress"
import { firstEra } from "@/labs/fair-elections"
import type { Invent } from "./invent"
import { saveInvent } from "./saved-draft"

const load = () => loadProgress().fairElections

export function useDinnerDraft(invent: Invent, onResume: (draft: FairElectionsDraft) => void) {
    useSavedDraft({
        load,
        onResume,
        save: saveFairElectionsDraft,
        output: {
            stage: "inventing",
            era: firstEra,
            attempts: 0,
            invent: saveInvent(invent)
        }
    })
}
