import { createFileRoute, Link } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import {
    clearAllDeviceProgress,
    type DeviceBackup,
    loadProgress,
    restoreDeviceProgress,
    type ToolkitEntry
} from "@/app/lib/progress"
import { Kicker, Screen } from "@/components/stage/screen"

export const Route = createFileRoute("/toolkit")({ component: Toolkit })

const labRoute: Record<string, string> = {
    "secret-messages": "/labs/secret-messages",
    telegram: "/labs/telegram",
    "torn-qr": "/labs/torn-qr",
    "shorter-messages": "/labs/shorter-messages",
    "fair-elections": "/labs/fair-elections"
}

function Toolkit() {
    const [entries, setEntries] = useState<readonly ToolkitEntry[]>([])
    const [undoBackup, setUndoBackup] = useState<DeviceBackup | null>(null)

    useEffect(() => {
        setEntries(loadProgress().toolkit ?? [])
    }, [])

    const handleClear = () => {
        setUndoBackup(clearAllDeviceProgress())
        setEntries([])
    }

    const handleUndo = () => {
        if (!undoBackup) return
        restoreDeviceProgress(undoBackup)
        setUndoBackup(null)
        setEntries(loadProgress().toolkit ?? [])
    }

    return (
        <Screen
            top={
                <div className="flex items-center justify-between border-rule border-b pb-3 text-sm">
                    <Link
                        to="/"
                        className="inline-flex min-h-11 items-center text-ink-soft underline underline-offset-4 hover:text-ink"
                    >
                        ← Home
                    </Link>
                    {entries.length > 0 ? (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="min-h-11 text-ink-soft underline underline-offset-4 hover:text-ink"
                        >
                            Start fresh
                        </button>
                    ) : null}
                </div>
            }
        >
            <section className="mt-4">
                <Kicker>Field notebook</Kicker>
                <h1 className="editorial-title mt-2">What you built.</h1>
                <p className="mt-2 text-ink-soft text-[16px] leading-snug">
                    Your rules, who beat you to them in history, and where they cracked.
                </p>
            </section>

            {undoBackup ? (
                <div className="paper-slip mt-5 flex items-center justify-between text-sm">
                    <span className="text-ink-soft">Notebook cleared.</span>
                    <button
                        type="button"
                        onClick={handleUndo}
                        className="min-h-11 px-2 font-medium text-accent underline underline-offset-4"
                    >
                        Undo
                    </button>
                </div>
            ) : null}

            {entries.length === 0 ? (
                <div className="mt-7 border-rule border-y border-dashed px-4 py-10 text-center">
                    <p className="font-serif text-ink-soft text-lg italic">
                        Your first invention goes here
                    </p>
                    <Link
                        to="/labs/secret-messages"
                        className="mt-4 inline-flex min-h-11 items-center text-accent text-sm underline underline-offset-4"
                    >
                        Open Secret Messages →
                    </Link>
                </div>
            ) : (
                <ul className="index-list mt-6">
                    {entries.map((entry) => (
                        <li key={entry.id} className="index-row flex-col gap-1">
                            <div className="flex w-full items-baseline justify-between gap-2">
                                <span className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                                    {entry.labTitle}
                                </span>
                                <Link
                                    to={labRoute[entry.labId] ?? "/"}
                                    className="text-accent text-xs underline underline-offset-4"
                                >
                                    Reopen →
                                </Link>
                            </div>
                            <p className="font-semibold text-[18px]">{entry.predecessor}</p>
                            <p className="break-words font-mono text-ink-soft text-xs">
                                {entry.summary}
                            </p>
                            <p className="mt-1 text-sm">{entry.status}</p>
                        </li>
                    ))}
                </ul>
            )}
        </Screen>
    )
}
