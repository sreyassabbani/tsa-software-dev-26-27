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
import { Screen } from "@/components/stage/screen"
import { Button, buttonVariants } from "@/components/ui/button"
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
            width="wide"
            top={
                <nav className="top-bar" aria-label="Main navigation">
                    <span className="brand-link">{PRODUCT_NAME}</span>
                    <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-6">
                        <a className="nav-link" href="#labs">
                            Labs
                        </a>
                        <Link className="nav-link" to="/mix">
                            Pick the tool
                        </Link>
                        <Link className="nav-link" to="/toolkit">
                            Toolkit{toolkitCount > 0 ? ` (${toolkitCount})` : ""}
                        </Link>
                    </div>
                </nav>
            }
        >
            <section className="home-lead" aria-labelledby="home-title">
                <div>
                    <h1 id="home-title" className="home-title">
                        Can you keep a telegram secret?
                    </h1>
                    <p className="home-intro">
                        Invent your own way to scramble a real 1917 telegram. Then a codebreaker
                        tries the tricks people actually used, starting with letter counting from
                        the 800s, and shows you where your cipher gave itself away.
                    </p>
                    <Link to="/labs/telegram" className={buttonVariants()}>
                        {progress.telegram ? "Continue Telegram" : "Open Telegram"}
                        <span aria-hidden="true">→</span>
                    </Link>
                    {progress.telegram ? (
                        <p className="mt-2 font-mono text-ink-soft text-xs">
                            {yearText(progress.telegram.era)}
                        </p>
                    ) : null}
                </div>
                <figure className="telegram-sample">
                    <figcaption>Sample telegram</figcaption>
                    <div className="sample-message">
                        <span>Original</span>
                        <samp>MEET AT DUSK</samp>
                    </div>
                    <div className="sample-shift">
                        <span aria-hidden="true">↓</span> Shift every letter by 3
                    </div>
                    <div className="sample-message sample-message-cipher">
                        <span>What gets sent</span>
                        <samp>PHHW DW GXVN</samp>
                    </div>
                </figure>
            </section>

            <section id="labs" className="home-section" aria-labelledby="labs-heading">
                <h2 id="labs-heading" className="editorial-sub">
                    Labs
                </h2>
                <ul className="home-lab-list">
                    {labs.map((lab) => {
                        const status =
                            lab.id === "secret-messages" && progress.meetup
                                ? "Continue"
                                : progress.completedLabs.includes(lab.id)
                                  ? "✓ Done"
                                  : undefined
                        return (
                            <li key={lab.id}>
                                <Link to={lab.to} className="index-row lab-link">
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-semibold text-lg">
                                            {lab.title}
                                        </span>
                                        <span className="mt-1 block text-ink-soft text-sm">
                                            {lab.description}
                                        </span>
                                        {status ? (
                                            <span className="mt-1 block text-accent text-sm">
                                                {status}
                                            </span>
                                        ) : null}
                                    </span>
                                    <span className="lab-arrow" aria-hidden="true">
                                        ↗
                                    </span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </section>

            <section className="home-section home-more" aria-labelledby="practice-heading">
                <h2 id="practice-heading" className="editorial-sub">
                    More to try
                </h2>
                <div className="flex flex-wrap gap-x-5 gap-y-1">
                    <Link className="nav-link" to="/challenges">
                        Weekend challenges <span aria-hidden="true">→</span>
                    </Link>
                    <Link className="nav-link" to="/versus">
                        Judge vs. Judge <span aria-hidden="true">→</span>
                    </Link>
                </div>
            </section>

            {undoBackup ? (
                <div className="paper-slip mt-6 flex items-center justify-between gap-3 text-sm">
                    <output>Progress cleared.</output>
                    <Button tone="quiet" onClick={handleUndo}>
                        Undo
                    </Button>
                </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 border-rule border-t pt-2 text-sm">
                <Link to="/dev" className="nav-link">
                    Component gallery
                </Link>
                {hasProgress ? (
                    <Button tone="bare" onClick={handleStartFresh}>
                        Start fresh
                    </Button>
                ) : null}
            </div>
        </Screen>
    )
}

const labs = [
    {
        id: "secret-messages",
        to: "/labs/secret-messages",
        title: "Secret Messages",
        description: "Tell a friend where to meet in two notes, while someone else reads them too."
    },
    {
        id: "fair-elections",
        to: "/labs/fair-elections",
        title: "Fair Elections",
        description:
            "Burlington’s 2009 race for mayor had three possible winners, depending on how you counted."
    },
    {
        id: "torn-qr",
        to: "/labs/torn-qr",
        title: "Torn QR Codes",
        description: "A QR code still scans with a smudge on it. Work out how."
    },
    {
        id: "shorter-messages",
        to: "/labs/shorter-messages",
        title: "Shorter Messages",
        description:
            "Give common letters shorter codes, without the receiver losing track of where each letter ends."
    }
] as const
