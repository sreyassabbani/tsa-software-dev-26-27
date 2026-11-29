import { createFileRoute, Link } from "@tanstack/react-router"
import { Printer } from "lucide-react"
import { useEffect, useState } from "react"
import { learningRecord } from "@/app/lib/learning-record"
import { loadProgress } from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button, buttonVariants } from "@/components/ui/button"

export const Route = createFileRoute("/review")({ component: LearningRecord })

function LearningRecord() {
    const [rows, setRows] = useState<ReturnType<typeof learningRecord>>()
    useEffect(() => setRows(learningRecord(loadProgress())), [])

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
                        <ul className="grid gap-3 md:grid-cols-2">
                            {rows.map(({ id, title, decision, reason, marks }) => (
                                <li
                                    key={id}
                                    className="sheet space-y-2 break-words print:break-inside-avoid"
                                >
                                    <h2 className="font-semibold">{title}</h2>
                                    <p>{decision}</p>
                                    {marks.length > 0 && (
                                        <ul
                                            aria-label="Marked evidence"
                                            className="flex flex-wrap gap-2"
                                        >
                                            {marks.map((mark) => (
                                                <li
                                                    key={mark}
                                                    className="rounded border border-rule bg-paper px-2 py-1 text-sm"
                                                >
                                                    {mark}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <blockquote className="whitespace-pre-wrap border-rule border-l-2 pl-3">
                                        {reason}
                                    </blockquote>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
                            <Button tone="quiet" type="button" onClick={() => window.print()}>
                                <Printer aria-hidden="true" className="size-4" />
                                Print or save a PDF
                            </Button>
                            <Link to="/about" className={buttonVariants({ tone: "bare" })}>
                                Use it with a class
                            </Link>
                        </div>
                    </>
                ))}
        </Screen>
    )
}
