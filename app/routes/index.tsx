import { createFileRoute, Link } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { LearnerPath } from "@/app/challenges/learner-path"
import { SuggestedNext } from "@/app/challenges/suggested-next"
import { learnerPath } from "@/app/lib/learner-path"
import {
    clearAllDeviceProgress,
    type DeviceBackup,
    type DeviceProgress,
    hasDeviceProgress,
    loadProgress,
    restoreDeviceProgress
} from "@/app/lib/progress"
import { MeetupSample } from "@/components/stage/meetup-sample"
import { Screen } from "@/components/stage/screen"
import { Button, buttonVariants } from "@/components/ui/button"
import { suggestNextProblem } from "@/labs/mixed-challenges/next-problem"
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
    const path = learnerPath(progress)
    const practiceLabel =
        progress.recapPractice?.length === 2
            ? "Review your decisions"
            : progress.recapPractice
              ? "Continue recap practice"
              : "Try the recap challenge"

    const nextPracticeLabel = progress.practiceAttempts?.length
        ? "Continue your practice"
        : "Try more situations"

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
                            Practice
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
                        Can you use what you learned?
                    </h1>
                    <p className="home-intro">
                        An idea can make sense in a lesson and be hard to spot somewhere else.
                        Practice noticing when it applies.
                    </p>
                    {path.next === "review" || path.next === "festival" ? (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            {path.next === "review" ? (
                                <Link to="/review" className={buttonVariants()}>
                                    See your learning record
                                </Link>
                            ) : (
                                <Link to="/follow-up" className={buttonVariants()}>
                                    Try one more situation
                                </Link>
                            )}
                            <Link to="/mix" className="nav-link">
                                Review your practice
                            </Link>
                            {path.done.recap && (
                                <Link to="/recap-practice" className="nav-link">
                                    {practiceLabel}
                                </Link>
                            )}
                        </div>
                    ) : path.next === "mixed" ? (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <Link to="/mix" className={buttonVariants()}>
                                {nextPracticeLabel}
                            </Link>
                            {path.done.recap && (
                                <Link to="/recap-practice" className="nav-link">
                                    {practiceLabel}
                                </Link>
                            )}
                        </div>
                    ) : path.next === "recap" ? (
                        <Link to="/recap-practice" className={buttonVariants()}>
                            {practiceLabel}
                        </Link>
                    ) : (
                        <Link to="/labs/secret-messages" className={buttonVariants()}>
                            {progress.meetup ? "Continue the meetup" : "Start with the meetup"}
                        </Link>
                    )}
                    <div className="mt-2">
                        <Link className="nav-link" to="/about">
                            How Reframe teaches <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </div>
                <MeetupSample />
            </section>

            <LearnerPath path={path} />

            <SuggestedNext suggestion={suggestNextProblem(progress)} />

            <section id="labs" className="home-section" aria-labelledby="labs-heading">
                <h2 id="labs-heading" className="editorial-sub">
                    Labs
                </h2>
                <ul className="home-lab-list">
                    {labs.map((lab) => {
                        const status =
                            (lab.id === "secret-messages" && progress.meetup) ||
                            (lab.id === "telegram" && progress.telegram) ||
                            (lab.id === "torn-qr" && progress.tornQr) ||
                            (lab.id === "shorter-messages" && progress.shorterMessages) ||
                            (lab.id === "fair-elections" && progress.fairElections)
                                ? "Continue"
                                : progress.completedLabs.includes(lab.id)
                                  ? "✓ Done"
                                  : undefined
                        return (
                            <li key={lab.id}>
                                <Link to={lab.to} className="index-row lab-link">
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-base font-semibold leading-snug">
                                            {lab.title}
                                        </span>
                                        <span className="mt-1 block text-sm leading-snug text-ink-soft">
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
                    <Link className="nav-link" to="/review">
                        Learning record <span aria-hidden="true">→</span>
                    </Link>
                    <Link className="nav-link" to="/classroom">
                        Classroom <span aria-hidden="true">→</span>
                    </Link>
                    <Link className="nav-link" to="/challenges">
                        Weekend challenges <span aria-hidden="true">→</span>
                    </Link>
                    <Link className="nav-link" to="/versus">
                        Judge vs. Judge <span aria-hidden="true">→</span>
                    </Link>
                    <Link className="nav-link" to="/labs/school-match">
                        Who Gets Which School <span aria-hidden="true">→</span>
                    </Link>
                    <Link className="nav-link" to="/labs/secrets-in-public">
                        Secrets in Public <span aria-hidden="true">→</span>
                    </Link>
                    <Link className="nav-link" to="/labs/ranking-web">
                        Ranking the Web <span aria-hidden="true">→</span>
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
        id: "telegram",
        to: "/labs/telegram",
        title: "Telegram cipher",
        description: "Scramble a real telegram and watch a codebreaker test your rule."
    },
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
        description: "See how changing the count changes who wins the same ranked ballots."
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
