import { ScenePlayer } from "@/components/stage/scene-player"
import type { AttackOutcome } from "@/engine/adversary"
import type { Timeline } from "@/engine/timeline"

/** The story of the attack that broke the invention; a surviving one never stops here. */
export function AttackingView<Subject, Evidence>({
    outcome,
    cruxFor,
    onClose
}: {
    outcome: AttackOutcome<Subject, Evidence> | undefined
    cruxFor: (evidence: Evidence) => Timeline
    onClose: () => void
}) {
    if (outcome?.kind !== "broken") return null
    return <ScenePlayer timeline={cruxFor(outcome.evidence)} onClose={onClose} />
}
