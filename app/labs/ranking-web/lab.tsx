import "./ranking-theme.css"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Trail } from "@/components/stage/trail"
import { CardContent } from "./card-content"
import { problem, trailCopy } from "./script"
import { describeSearchCard } from "./trail-rows"
import { useSearchTrail } from "./use-search-trail"

export function RankingWebLab() {
    const actions = useSearchTrail()
    const { trail, ready } = actions

    return (
        <Screen width="wide" className="search-lab" top={<LabTopBar title={problem.title} />}>
            <Trail
                cards={trail}
                describe={describeSearchCard}
                pastLabel={trailCopy.pastLabel}
                ready={ready}
                renderCard={(card, index, mode) => (
                    <CardContent
                        card={card}
                        after={trail[index + 1]}
                        actions={mode === "active" && ready ? actions : undefined}
                    />
                )}
            />
        </Screen>
    )
}
