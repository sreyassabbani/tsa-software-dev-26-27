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
    const qrCompleted = progress.completedLabs.includes("torn-qr")
    const compressionCompleted = progress.completedLabs.includes("shorter-messages")
    const electionsCompleted = progress.completedLabs.includes("fair-elections")
    const toolkitCount = progress.toolkit?.length ?? 0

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
                <div className="flex items-center justify-between border-rule border-b pb-3">
                    <p className="font-mono text-ink-soft text-xs uppercase tracking-widest">
                        {PRODUCT_NAME}
                    </p>
                    <Link
                        to="/toolkit"
                        className="inline-flex min-h-11 items-center font-mono text-ink-soft text-xs uppercase tracking-wider underline underline-offset-4 hover:text-ink"
                    >
                        Toolkit{toolkitCount > 0 ? ` (${toolkitCount})` : ""}
                    </Link>
                </div>
            }
        >
            <section className="mt-6">
                <h1 className="editorial-title">
                    Invent it. Watch it get attacked. Meet who invented it first.
                </h1>
                <p className="mt-3 max-w-[36ch] text-[16px] text-ink-soft leading-relaxed">
                    Build your own rule before anyone teaches you the textbook name.
                </p>
            </section>

            <section className="mt-8" aria-labelledby="labs">
                <Kicker id="labs">Four problems</Kicker>
                <div className="index-list mt-3">
                    <Link
                        to="/labs/secret-messages"
                        className="index-row outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <span className="index-stamp ciphers" aria-hidden="true">
                            01
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                                <span className="font-semibold text-[18px]">Secret Messages</span>
                                {meetupInProgress ? (
                                    <span className="font-mono text-accent text-xs">Continue</span>
                                ) : meetupCompleted ? (
                                    <span className="font-mono text-pass text-xs">✓ Done</span>
                                ) : null}
                            </span>
                            <span className="mt-0.5 block text-ink-soft text-sm leading-snug">
                                Pass two notes. Keep the meetup between friends.
                            </span>
                        </span>
                    </Link>

                    {telegramInProgress || telegramCompleted ? (
                        <Link
                            to="/labs/telegram"
                            className="index-row outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                            <span className="index-stamp telegram" aria-hidden="true">
                                1b
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="flex items-baseline justify-between gap-2">
                                    <span className="font-semibold text-[18px]">
                                        Telegram cipher
                                    </span>
                                    {telegramInProgress ? (
                                        <span className="font-mono text-accent text-xs">
                                            Continue · {yearText(telegramInProgress.era)}
                                        </span>
                                    ) : (
                                        <span className="font-mono text-pass text-xs">✓ Done</span>
                                    )}
                                </span>
                                <span className="mt-0.5 block text-ink-soft text-sm leading-snug">
                                    Test your cipher against 1586, 1863, and 1925.
                                </span>
                            </span>
                        </Link>
                    ) : null}

                    <Link
                        to="/labs/torn-qr"
                        className="index-row outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <span className="index-stamp qr" aria-hidden="true">
                            02
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                                <span className="font-semibold text-[18px]">Torn QR Codes</span>
                                {qrCompleted ? (
                                    <span className="font-mono text-pass text-xs">✓ Done</span>
                                ) : null}
                            </span>
                            <span className="mt-0.5 block text-ink-soft text-sm leading-snug">
                                Scribble on a code and it still scans. Make 4 bits survive a flip.
                            </span>
                        </span>
                    </Link>

                    <Link
                        to="/labs/shorter-messages"
                        className="index-row outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <span className="index-stamp wire" aria-hidden="true">
                            03
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                                <span className="font-semibold text-[18px]">Shorter Messages</span>
                                {compressionCompleted ? (
                                    <span className="font-mono text-pass text-xs">✓ Done</span>
                                ) : null}
                            </span>
                            <span className="mt-0.5 block text-ink-soft text-sm leading-snug">
                                Cut the bits on a telegraph wire with no pauses between letters.
                            </span>
                        </span>
                    </Link>

                    <Link
                        to="/labs/fair-elections"
                        className="index-row outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <span className="index-stamp ballot" aria-hidden="true">
                            04
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                                <span className="font-semibold text-[18px]">Fair Elections</span>
                                {electionsCompleted ? (
                                    <span className="font-mono text-pass text-xs">✓ Done</span>
                                ) : null}
                            </span>
                            <span className="mt-0.5 block text-ink-soft text-sm leading-snug">
                                8,980 real ballots, three different winners. Pick a rule.
                            </span>
                        </span>
                    </Link>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                    <Link
                        className="inline-flex min-h-11 items-center underline underline-offset-4"
                        to="/challenges"
                    >
                        Try a challenge
                    </Link>
                    <Link
                        className="inline-flex min-h-11 items-center underline underline-offset-4"
                        to="/mix"
                    >
                        Pick the tool
                    </Link>
                    <Link
                        className="inline-flex min-h-11 items-center underline underline-offset-4"
                        to="/versus"
                    >
                        Judge vs. Judge
                    </Link>
                </div>
            </section>

            {undoBackup ? (
                <div className="paper-slip mt-6 flex items-center justify-between text-sm">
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

            <div className="mt-auto flex items-center justify-between gap-4 border-rule border-t pt-4 text-sm">
                <Link
                    to="/dev"
                    className="inline-flex min-h-11 items-center text-ink-soft underline underline-offset-4"
                >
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
