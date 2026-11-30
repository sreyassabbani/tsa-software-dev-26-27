import { PredecessorCard } from "@/components/stage/predecessor-card"
import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type QrFamilyId, type QrInvention, revealFor } from "@/labs/torn-qr"
import { type Found, predecessorOf, Yours } from "./judged"

/** The reveal story once, then the predecessor card; the story can be replayed. */
export function RevealingView({
    found,
    lines,
    invention,
    played,
    onPlayed,
    onReplay,
    onApply
}: {
    found: Found
    lines: readonly string[]
    invention: QrInvention | undefined
    played: boolean
    onPlayed: () => void
    onReplay: () => void
    onApply: () => void
}) {
    if (found.kind === "recognized" && !played) {
        return (
            <ScenePlayer
                timeline={revealFor(found.family.id as QrFamilyId, lines)}
                onClose={onPlayed}
            />
        )
    }
    return (
        <Screen
            top={<LabTopBar title="Torn QR Codes" detail="Predecessor" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onApply}>
                        Where it runs today
                    </Button>
                    {found.kind === "recognized" ? (
                        <Button tone="bare" width="full" onClick={onReplay}>
                            Watch again
                        </Button>
                    ) : null}
                </div>
            }
        >
            <PredecessorCard
                predecessor={predecessorOf(found)}
                yours={<Yours lines={lines} />}
                theirs={
                    invention ? (
                        <p className="text-ink-soft text-[length:var(--text-mono-data)]">
                            Same shape as yours: {invention.codewordLength} bits sent for every 4.
                        </p>
                    ) : undefined
                }
            />
        </Screen>
    )
}
