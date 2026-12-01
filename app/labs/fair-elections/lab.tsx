import { LabTopBar, Screen } from "@/components/stage/screen"
import { Trail } from "@/components/stage/trail"
import { CardContent } from "./card-content"
import { DinnerProgress } from "./dinner-progress"
import { problem, trailCopy } from "./script"
import { describeDinnerCard } from "./trail-rows"
import { useDinnerTrail } from "./use-dinner-trail"

export function FairElectionsLab({ words, byHand }: { words?: string; byHand?: boolean }) {
    const actions = useDinnerTrail(words, byHand)
    const { trail, ready } = actions
    const firstGroup = trail.findIndex((step) => step.kind === "objection")
    const hasGroup = (index: number) =>
        (trail[0].carried?.votes.length ?? 0) > 0 || (firstGroup !== -1 && firstGroup < index)

    return (
        <Screen width="lab" className="dinner-lab" top={<LabTopBar title={problem.title} />}>
            <DinnerProgress trail={trail} />
            <Trail
                cards={trail}
                describe={describeDinnerCard}
                pastLabel={trailCopy.title}
                ready={ready}
                renderCard={(card, index, mode) => (
                    <CardContent
                        card={card}
                        hasGroup={hasGroup(index)}
                        after={trail[index + 1]}
                        actions={mode === "active" && ready ? actions : undefined}
                    />
                )}
            />
        </Screen>
    )
}
