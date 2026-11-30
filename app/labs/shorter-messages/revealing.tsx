import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type CodeTable, type CompressionFamilyId, revealFor } from "@/labs/shorter-messages"
import type { CompressionFound } from "@/labs/shorter-messages/verdict"
import { LabPredecessor, summarizeTable } from "./predecessor-parts"

/** The reveal story once, then the predecessor card; the story can be replayed. */
export function RevealingView({
    found,
    table,
    played,
    onPlayed,
    onReplay,
    onApply
}: {
    found: CompressionFound
    table: CodeTable
    played: boolean
    onPlayed: () => void
    onReplay: () => void
    onApply: () => void
}) {
    if (found.kind === "recognized" && !played) {
        return (
            <ScenePlayer
                timeline={revealFor(found.family.id as CompressionFamilyId, summarizeTable(table))}
                onClose={onPlayed}
            />
        )
    }
    return (
        <Screen
            top={<LabTopBar title="Shorter Messages" detail="Predecessor" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onApply}>
                        Where it runs today
                    </Button>
                    {found.kind === "recognized" ? (
                        <Button tone="bare" width="full" onClick={onReplay}>
                            Replay story
                        </Button>
                    ) : null}
                </div>
            }
        >
            <LabPredecessor found={found} table={table} />
        </Screen>
    )
}
