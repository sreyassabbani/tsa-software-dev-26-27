import { Music } from "lucide-react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Trail } from "@/components/stage/trail"
import { CardContent } from "./card-content"
import { folds, opening } from "./script"
import { useClapTrail } from "./use-clap-trail"

export function ClapPatternsPage() {
    const actions = useClapTrail()
    return (
        <Screen top={<LabTopBar title={opening.title} />}>
            <Trail
                cards={actions.trail}
                ready={actions.ready}
                pastLabel={(count) => `Your steps · ${count}`}
                describe={(card) => ({
                    owner:
                        card.kind === "snag" ? "snag" : card.kind === "reveal" ? "history" : "you",
                    summary: {
                        Icon: Music,
                        value: folds[
                            card.kind === "ambiguity" || card.kind === "could-not-read"
                                ? "writing"
                                : card.kind
                        ]
                    }
                })}
                renderCard={(card, _index, mode) => (
                    <CardContent
                        card={card}
                        actions={mode === "active" && actions.ready ? actions : undefined}
                    />
                )}
            />
        </Screen>
    )
}
