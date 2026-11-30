import { ScenePlayer } from "@/components/stage/scene-player"
import {
    describeVotingRule,
    type ElectionFamilyId,
    type ElectionInvention,
    revealFor
} from "@/labs/fair-elections"
import { type Found, RevealScreen } from "./judged"

/** The reveal story once, then the predecessor card; the story can be replayed. */
export function RevealingView({
    invention,
    found,
    played,
    onPlayed,
    onReplay,
    onApply
}: {
    invention: ElectionInvention
    found: Found
    played: boolean
    onPlayed: () => void
    onReplay: () => void
    onApply: () => void
}) {
    if (found.kind === "recognized" && !played) {
        return (
            <ScenePlayer
                timeline={revealFor(
                    found.family.id as ElectionFamilyId,
                    describeVotingRule(invention.rule)
                )}
                onClose={onPlayed}
            />
        )
    }
    return (
        <RevealScreen invention={invention} found={found} onApply={onApply} onReplay={onReplay} />
    )
}
