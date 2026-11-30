import { useSavedDraft } from "@/app/labs/shared/use-saved-draft"
import { type FairElectionsDraft, loadProgress, saveFairElectionsDraft } from "@/app/lib/progress"
import { firstEra } from "@/labs/fair-elections"
import { readFairElectionsDraft } from "./read-draft"
import { saveInvent } from "./saved-draft"
import { activeCard, type DinnerTrail } from "./trail"

const entryKey = () => window.history.state?.__TSR_key as string | undefined
const entryStorageKey = (key: string) => `reframe:dinner-entry:${key}`

function load() {
    const local = loadProgress().fairElections
    const key = entryKey()
    if (key && local?.trailId) {
        try {
            const snapshot = window.sessionStorage.getItem(entryStorageKey(key))
            const saved = snapshot ? readFairElectionsDraft(JSON.parse(snapshot)) : undefined
            if (saved?.trailId === local.trailId) return saved
        } catch {
            return local
        }
    }
    return local ?? null
}

function save(draft: FairElectionsDraft) {
    // Every entry shares the device draft's lifetime. Resetting progress or
    // undoing that reset also invalidates or restores its browser snapshots.
    const trailId =
        loadProgress().fairElections?.trailId ??
        window.crypto.getRandomValues(new Uint32Array(4)).join("-")
    const saved = { ...draft, trailId }
    saveFairElectionsDraft(saved)
    const key = entryKey()
    if (!key) return
    try {
        // A previous browser entry can still return to its own trail after the
        // learner opens a different sentence in the same tab.
        window.sessionStorage.setItem(entryStorageKey(key), JSON.stringify(saved))
    } catch {
        // Local progress remains available if session storage is full or disabled.
    }
}

export function useDinnerDraft(
    trail: DinnerTrail | undefined,
    words: string | undefined,
    onResume: (draft: FairElectionsDraft | null) => void
) {
    const card = trail && activeCard(trail)
    const writing = trail && (card && "writing" in card ? card.writing : trail[0].writing)
    useSavedDraft({
        load,
        save,
        onResume,
        output: writing && {
            stage:
                card?.kind === "history"
                    ? "revealing"
                    : card?.kind === "baseball" || card?.kind === "baseball-answer"
                      ? "applying"
                      : "inventing",
            era: firstEra,
            attempts: 0,
            invent: saveInvent({ ...writing, words: { kind: "blank" } }),
            entryWords: words,
            trail
        }
    })
}
