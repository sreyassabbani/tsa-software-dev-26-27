import { ScenePlayer } from "@/components/stage/scene-player"
import { cruxFor } from "@/labs/fair-elections"
import type { Outcome } from "./judged"

/** The story of the attack that broke the rule; a surviving rule never stops here. */
export function AttackingView({
    outcome,
    onClose
}: {
    outcome: Outcome | undefined
    onClose: () => void
}) {
    if (outcome?.kind !== "broken") return null
    return <ScenePlayer timeline={cruxFor(outcome.evidence)} onClose={onClose} />
}
