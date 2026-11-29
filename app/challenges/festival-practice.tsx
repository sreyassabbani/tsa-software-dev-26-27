import { useEffect, useRef, useState } from "react"
import { loadProgress, saveFestivalDecision } from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import type { FestivalDecision } from "@/labs/mixed-challenges/festival"
import { FestivalDraft } from "./festival-draft"
import { FestivalReview } from "./festival-review"

export function FestivalPractice() {
    const [loaded, setLoaded] = useState(false)
    const [decision, setDecision] = useState<FestivalDecision>()
    const title = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        setDecision(loadProgress().festival)
        setLoaded(true)
    }, [])

    useEffect(() => {
        if (decision) title.current?.focus()
    }, [decision])

    return (
        <Screen width="wide" top={<LabTopBar title="New situation" />}>
            <p className="section-label">Sample festival</p>
            <h1 className="scene-title mt-3" tabIndex={-1} ref={title}>
                {decision ? "What did your notice reveal?" : "Publish the festival shortlist"}
            </h1>
            {loaded &&
                (decision ? (
                    <FestivalReview decision={decision} />
                ) : (
                    <FestivalDraft onSubmit={(next) => setDecision(saveFestivalDecision(next))} />
                ))}
        </Screen>
    )
}
