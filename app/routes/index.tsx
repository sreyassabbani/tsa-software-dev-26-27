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

    const meetupInProgress = progress.meetup
    const meetupCompleted = progress.completedLabs.includes("secret-messages")
    const telegramInProgress = progress.telegram
    const telegramCompleted = progress.completedLabs.includes("telegram")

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
                    {PRODUCT_NAME}
                </p>
            }
        >
            <section className="mt-10">
                <h1 className="mt-6 font-semibold text-[34px] leading-[1.1] tracking-tight">
                    Invent it. Watch it get attacked. Meet who invented it first.
                </h1>
                <p className="mt-4 text-[17px] text-ink-soft leading-snug">
                    Make your own rule and see what someone else can figure out.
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
                        {meetupInProgress ? (
                            <span className="rounded-tile border border-accent bg-accent-soft px-2 py-0.5 font-mono text-accent text-xs">
                                Continue
                            </span>
                        ) : meetupCompleted ? (
                            <span className="font-mono text-pass text-xs">✓ Completed</span>
                        ) : null}
                    </div>
                    <span className="mt-1 block text-ink-soft">
                        Pass two notes. Keep the meetup between friends.
                    </span>
                </Link>

                {telegramInProgress || telegramCompleted ? (
                    <Link
                        to="/labs/telegram"
                        className="mt-3 block rounded-tile border border-rule px-4 py-4 outline-none hover:bg-paper-deep focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="block font-semibold text-[19px]">Telegram cipher</span>
                            {telegramInProgress ? (
                                <span className="rounded-tile border border-accent bg-accent-soft px-2 py-0.5 font-mono text-accent text-xs">
                                    Continue · {yearText(telegramInProgress.era)}
                                </span>
                            ) : (
                                <span className="font-mono text-pass text-xs">✓ Completed</span>
                            )}
                        </div>
                        <span className="mt-1 block text-ink-soft">
                            Build a cipher and test it across eras.
                        </span>
                    </Link>
                ) : null}

                <Link className="mt-5 block min-h-11 underline" to="/challenges">
                    Try a challenge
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
