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
                <div className="flex items-center justify-between text-sm">
                    <Link to="/" className="text-ink-soft underline underline-offset-4">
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
                <Kicker>Toolkit</Kicker>
                <h1 className="mt-2 font-semibold text-[28px] leading-tight tracking-tight">
                    What you invented
                </h1>
                <p className="mt-2 text-ink-soft text-[16px] leading-snug">
                    Every method you built, who invented it first, and how it held up.
                </p>
            </section>

            {undoBackup ? (
                <div className="mt-5 flex items-center justify-between rounded-tile border border-rule px-4 py-2 text-sm">
                    <span className="text-ink-soft">Toolkit cleared.</span>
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
                <div className="mt-6 rounded-tile border border-rule border-dashed px-5 py-10 text-center">
                    <p className="font-medium text-ink-soft">Your first invention goes here</p>
                    <Link
                        to="/labs/secret-messages"
                        className="mt-4 inline-flex min-h-11 items-center text-accent text-sm underline underline-offset-4"
                    >
                        Start with Secret Messages →
                    </Link>
                </div>
            ) : (
                <ul className="mt-6 flex flex-col gap-3">
                    {entries.map((entry) => (
                        <li key={entry.id} className="rounded-tile border border-rule p-4">
                            <div className="flex items-center justify-between gap-2">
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
                            <p className="mt-1 font-semibold text-[18px]">{entry.predecessor}</p>
                            <p className="mt-1 break-words font-mono text-ink-soft text-xs">
                                {entry.summary}
                            </p>
                            <p className="mt-2 text-sm">{entry.status}</p>
                        </li>
                    ))}
                </ul>
            )}
        </Screen>
    )
}
