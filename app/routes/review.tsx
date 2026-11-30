import { createFileRoute, Link } from "@tanstack/react-router"
import { Download, Printer } from "lucide-react"
import { useEffect, useState } from "react"
import { ReasonCard } from "@/app/challenges/reason-card"
import { SuggestedNext } from "@/app/challenges/suggested-next"
import { exportClassroomRecord } from "@/app/lib/classroom-record"
import { learningRecord } from "@/app/lib/learning-record"
import { type DeviceProgress, loadProgress } from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button, buttonVariants } from "@/components/ui/button"
import { suggestNextProblem } from "@/labs/mixed-challenges/next-problem"

export const Route = createFileRoute("/review")({ component: LearningRecord })

function LearningRecord() {
    const [progress, setProgress] = useState<DeviceProgress>()
    useEffect(() => setProgress(loadProgress()), [])
    const rows = progress ? learningRecord(progress) : undefined

    function exportRecord() {
        if (!progress || !rows?.length) return
        const file = new Blob([exportClassroomRecord(progress)], { type: "application/json" })
        const url = URL.createObjectURL(file)
        const link = document.createElement("a")
        link.href = url
        link.download = "reframe-learning-record.json"
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    return (
        <Screen width="wide" top={<LabTopBar title="Learning record" />}>
            <h1 className="scene-title mt-3">What you noticed</h1>
            <p className="my-4 max-w-prose">
                Your first decisions, reasons and marked evidence from this device.
            </p>
            {rows &&
                (rows.length === 0 ? (
                    <>
                        <p className="mb-4">
                            Your decisions will appear here after you finish a set.
                        </p>
                        <Link to="/mix" className={buttonVariants()}>
                            Try a new situation
                        </Link>
                    </>
                ) : (
                    <>
                        <h2 className="sr-only">Saved decisions</h2>
                        <ul className="grid gap-3 md:grid-cols-2">
                            {rows.map((row) => (
                                <li
                                    key={row.id}
                                    className="sheet space-y-2 break-words print:break-inside-avoid"
                                >
                                    <ReasonCard row={row} />
                                </li>
                            ))}
                        </ul>
                        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
                            <Button type="button" onClick={exportRecord}>
                                <Download aria-hidden="true" className="size-4" />
                                Export learning record
                            </Button>
                            <Button tone="quiet" type="button" onClick={() => window.print()}>
                                <Printer aria-hidden="true" className="size-4" />
                                Print or save a PDF
                            </Button>
                            <Link to="/classroom" className={buttonVariants({ tone: "bare" })}>
                                Use it with a class
                            </Link>
                        </div>
                        <p className="mt-2 text-sm text-ink-soft print:hidden">
                            The file includes your submitted answers. Review them before sharing.
                        </p>
                        {progress ? (
                            <SuggestedNext suggestion={suggestNextProblem(progress)} />
                        ) : null}
                    </>
                ))}
        </Screen>
    )
}
