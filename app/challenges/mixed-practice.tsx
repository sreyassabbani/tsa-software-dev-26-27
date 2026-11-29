import { useEffect, useRef, useState } from "react"
import { loadProgress, savePracticeAttempt } from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import type { PracticeAttempt } from "@/labs/mixed-challenges/attempts"
import { challenges } from "@/labs/mixed-challenges/challenges"
import { PracticeCase } from "./practice-case"
import { PracticeComparison } from "./practice-comparison"

export function MixedPractice() {
    const [attempts, setAttempts] = useState<readonly PracticeAttempt[]>()
    const title = useRef<HTMLHeadingElement>(null)
    const index = attempts?.length ?? 0
    const current = challenges[index]

    useEffect(() => {
        setAttempts(loadProgress().practiceAttempts ?? [])
    }, [])

    useEffect(() => {
        if (index > 0) title.current?.focus()
    }, [index])

    return (
        <Screen width="wide" top={<LabTopBar title="New situations" />}>
            <p className="section-label">
                {current
                    ? `Sample case ${index + 1} of ${challenges.length}`
                    : "Review your decisions"}
            </p>
            <h1 className="scene-title mt-3" tabIndex={-1} ref={title}>
                {current ? current.title : "Which facts changed the decision?"}
            </h1>
            {attempts &&
                (current ? (
                    <PracticeCase
                        key={current.id}
                        challenge={current}
                        last={index === challenges.length - 1}
                        onSubmit={(attempt) => setAttempts(savePracticeAttempt(attempt, attempts))}
                    />
                ) : (
                    <PracticeComparison attempts={attempts} />
                ))}
        </Screen>
    )
}
