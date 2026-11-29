import { useEffect, useRef, useState } from "react"
import { loadProgress, saveRecapDecision } from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import {
    type RecapDecision,
    recapEditions,
    type RecapPractice as SavedPractice
} from "@/labs/secret-messages/recap-practice"
import { RecapDecisionForm } from "./recap-decision"
import { RecapReview } from "./recap-review"

export function RecapPractice() {
    const [saved, setSaved] = useState<SavedPractice>()
    const [loaded, setLoaded] = useState(false)
    const title = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        setSaved(loadProgress().recapPractice)
        setLoaded(true)
    }, [])

    const next = saved?.length ?? 0
    useEffect(() => {
        if (next === 0) return
        title.current?.focus()
    }, [next])

    function submit(edition: 0 | 1, decision: RecapDecision) {
        setSaved(saveRecapDecision(edition, decision, saved))
    }

    const completed = saved?.length === 2 ? saved : undefined
    const edition = saved ? 1 : 0

    return (
        <Screen width="wide" top={<LabTopBar title="Recap practice" />}>
            <p className="section-label">{completed ? "Compare your decisions" : "Sample story"}</p>
            <h1 ref={title} tabIndex={-1} className="scene-title mt-3">
                {completed ? "What could viewers work out?" : "What would you share?"}
            </h1>
            {loaded &&
                (completed ? (
                    <RecapReview decisions={completed} />
                ) : (
                    <RecapDecisionForm
                        key={edition}
                        edition={edition}
                        publicBadge={recapEditions[edition]}
                        onSubmit={(decision) => submit(edition, decision)}
                    />
                ))}
        </Screen>
    )
}
