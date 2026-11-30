import { useEffect, useRef, useState } from "react"
import { loadProgress, saveFestivalEdition } from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import {
    type FestivalDecision,
    festivalContrastProgram,
    festivalProgram
} from "@/labs/mixed-challenges/festival"
import { FestivalDraft } from "./festival-draft"
import { FestivalReview } from "./festival-review"

export function FestivalPractice() {
    const [loaded, setLoaded] = useState(false)
    const [decision, setDecision] = useState<FestivalDecision>()
    const [pending, setPending] = useState<FestivalDecision>()
    const [contrast, setContrast] = useState<FestivalDecision>()
    const title = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        const progress = loadProgress()
        setDecision(progress.festival)
        setPending(progress.festivalPending)
        setContrast(progress.festivalContrast)
        setLoaded(true)
    }, [])

    useEffect(() => {
        if (pending || decision) title.current?.focus()
    }, [decision, pending])

    return (
        <Screen width="wide" top={<LabTopBar title="New situation" />}>
            <p className="section-label">Sample festival</p>
            <h1 className="scene-title mt-3" tabIndex={-1} ref={title}>
                {decision ? "What did your notice reveal?" : "Publish the festival shortlist"}
            </h1>
            {loaded &&
                (decision ? (
                    <>
                        {contrast && <h2 className="mt-6 font-semibold">First edition</h2>}
                        <FestivalReview decision={decision} showNavigation={!contrast} />
                        {contrast && (
                            <>
                                <h2 className="mt-8 font-semibold">Second edition</h2>
                                <FestivalReview
                                    decision={contrast}
                                    programCode={festivalContrastProgram.code}
                                />
                            </>
                        )}
                    </>
                ) : (
                    <>
                        <p className="mt-3">
                            {pending
                                ? "Second edition: the earlier program has changed. Make a fresh decision before seeing either result."
                                : "First edition of two. You will see the results after both decisions."}
                        </p>
                        <FestivalDraft
                            key={pending ? "second" : "first"}
                            programCode={
                                pending ? festivalContrastProgram.code : festivalProgram.code
                            }
                            onSubmit={(next) => {
                                const saved = saveFestivalEdition(
                                    pending ? "second" : "first",
                                    next
                                )
                                if (saved) {
                                    setDecision(saved.festival)
                                    setPending(saved.festivalPending)
                                    setContrast(saved.festivalContrast)
                                } else if (pending) {
                                    setDecision(pending)
                                    setContrast(next)
                                } else {
                                    setPending(next)
                                }
                            }}
                        />
                    </>
                ))}
        </Screen>
    )
}
