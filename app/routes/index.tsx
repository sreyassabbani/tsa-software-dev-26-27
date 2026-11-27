import { createFileRoute, Link } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { yearText } from "@/app/labs/secret-messages/judge"
import {
    clearAllDeviceProgress,
    type DeviceBackup,
    type DeviceProgress,
    hasDeviceProgress,
    loadProgress,
    restoreDeviceProgress
} from "@/app/lib/progress"
import { AdversaryMark } from "@/components/stage/adversary"
import { Kicker, Screen } from "@/components/stage/screen"
import { PRODUCT_NAME } from "@/lib/site"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
    const [progress, setProgress] = useState<DeviceProgress>({ completedLabs: [] })
    const [hasProgress, setHasProgress] = useState(false)
    const [undoBackup, setUndoBackup] = useState<DeviceBackup | null>(null)

    useEffect(() => {
        setProgress(loadProgress())
        setHasProgress(hasDeviceProgress())
    }, [])

    const inProgress = progress.secretMessages
    const completed = progress.completedLabs.includes("secret-messages")

    const handleStartFresh = () => {
        const backup = clearAllDeviceProgress()
        setUndoBackup(backup)
        setProgress({ completedLabs: [] })
        setHasProgress(false)
    }

    const handleUndo = () => {
        if (!undoBackup) return
        restoreDeviceProgress(undoBackup)
        setUndoBackup(null)
        setProgress(loadProgress())
        setHasProgress(hasDeviceProgress())
    }

    return (
        <Screen
            top={
                <p className="font-mono text-ink-soft text-xs uppercase tracking-widest">
                    {PRODUCT_NAME} · working name
                </p>
            }
        >
            <section className="mt-10">
                <AdversaryMark size={48} />
                <h1 className="mt-6 font-semibold text-[34px] leading-[1.1] tracking-tight">
                    Invent it. Watch it get attacked. Meet who invented it first.
                </h1>
                <p className="mt-4 text-[17px] text-ink-soft leading-snug">
                    Every lab starts with a real problem. You build an answer from a few pieces, the
                    adversary tries to break it, and history tells you who had the same idea.
                </p>
            </section>

            <section className="mt-10" aria-labelledby="labs">
                <Kicker id="labs">Labs</Kicker>
                <Link
                    to="/labs/secret-messages"
                    className="mt-3 block rounded-tile border border-rule px-4 py-4 outline-none hover:bg-paper-deep focus-visible:ring-2 focus-visible:ring-accent"
                >
                    <div className="flex items-center justify-between gap-2">
                        <span className="block font-semibold text-[19px]">Secret Messages</span>
                        {inProgress ? (
                            <span className="rounded-tile border border-accent bg-accent-soft px-2 py-0.5 font-mono text-accent text-xs">
                                Continue · {yearText(inProgress.era)}
                            </span>
                        ) : completed ? (
                            <span className="font-mono text-pass text-xs">✓ Completed</span>
                        ) : null}
                    </div>
                    <span className="mt-1 block text-ink-soft">Make a cipher nobody can read.</span>
                </Link>
            </section>

            {undoBackup ? (
                <div className="mt-6 flex items-center justify-between rounded-tile border border-rule px-4 py-2 text-sm">
                    <span className="text-ink-soft">Progress cleared.</span>
                    <button
                        type="button"
                        onClick={handleUndo}
                        className="min-h-11 px-2 font-medium text-accent underline underline-offset-4"
                    >
                        Undo
                    </button>
                </div>
            ) : null}

            <div className="mt-auto flex items-center justify-between gap-4 pt-10 text-sm">
                <Link to="/dev" className="text-ink-soft underline underline-offset-4">
                    Component gallery
                </Link>
                {hasProgress ? (
                    <button
                        type="button"
                        onClick={handleStartFresh}
                        className="min-h-11 text-ink-soft underline underline-offset-4 hover:text-ink"
                    >
                        Start fresh
                    </button>
                ) : null}
            </div>
        </Screen>
    )
}
