import { PenLine } from "lucide-react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Trail } from "@/components/stage/trail"
import { CardContent } from "./card-content"
import { controls, folds, opening } from "./script"
import { useTreatmentTrail } from "./use-treatment-trail"

export function TreatmentComparisonPage() {
    const actions = useTreatmentTrail()
    return (
        <Screen width="wide" top={<LabTopBar title={opening.title} />}>
            <Trail
                cards={actions.trail}
                ready={actions.ready}
                pastLabel={controls.steps}
                describe={(card) => ({
                    owner:
                        card.kind === "reveal"
                            ? "history"
                            : card.kind === "snag" || card.kind === "rerun"
                              ? "snag"
                              : "you",
                    summary: {
                        Icon: PenLine,
                        value:
                            card.kind === "opening"
                                ? folds.opening
                                : card.kind === "read-back" || card.kind === "ambiguity"
                                  ? folds.reading
                                  : card.kind === "snag" || card.kind === "rerun"
                                    ? folds.snag
                                    : card.kind === "reveal"
                                      ? folds.reveal
                                      : card.kind === "crops" || card.kind === "pages"
                                        ? folds.life
                                        : folds.writing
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
