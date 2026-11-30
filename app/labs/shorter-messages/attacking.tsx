import { ScenePlayer } from "@/components/stage/scene-player"
import { cruxFor } from "@/labs/shorter-messages"
import type { CompressionOutcome } from "@/labs/shorter-messages/verdict"

/** The story of the attack that broke the code; a survived code never stops here. */
export function AttackingView({
    outcome,
    onClose
}: {
    outcome: CompressionOutcome | undefined
    onClose: () => void
}) {
    if (outcome?.kind !== "broken") return null
    return <ScenePlayer timeline={cruxFor(outcome.evidence)} onClose={onClose} />
}
