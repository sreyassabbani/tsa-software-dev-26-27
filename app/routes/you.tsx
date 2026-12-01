import { Dialog } from "@base-ui/react/dialog"
import { createFileRoute, Link } from "@tanstack/react-router"
import { BookOpenCheck, GraduationCap, Info, RotateCcw, Undo2, UserRound } from "lucide-react"
import { useEffect, useState } from "react"
import { IdeaShelf, SnagScore, XpStreak } from "@/app/home/dashboard"
import { type LearnerRecord, localDay, questionsFinished } from "@/app/lib/learner-record"
import {
    clearAllDeviceProgress,
    type DeviceBackup,
    loadProgress,
    restoreDeviceProgress
} from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button, buttonVariants } from "@/components/ui/button"

export const Route = createFileRoute("/you")({ component: Profile })

function Profile() {
    const [record, setRecord] = useState<LearnerRecord>([])
    const [today, setToday] = useState(0)
    const [resetOpen, setResetOpen] = useState(false)
    const [backup, setBackup] = useState<DeviceBackup>()
    const [message, setMessage] = useState("")
    useEffect(() => {
        const refresh = () => {
            setRecord(loadProgress().learnerRecord ?? [])
            setToday(localDay(new Date()))
        }
        refresh()
        window.addEventListener("storage", refresh)
        window.addEventListener("focus", refresh)
        return () => {
            window.removeEventListener("storage", refresh)
            window.removeEventListener("focus", refresh)
        }
    }, [])

    const startOver = () => {
        try {
            const removed = clearAllDeviceProgress()
            if (removed.local.length || removed.session.length) setBackup(removed)
            setRecord([])
            setMessage("Progress cleared.")
            setResetOpen(false)
        } catch {
            setMessage("Couldn't clear progress. Try again.")
            setResetOpen(false)
        }
    }

    const undo = () => {
        if (!backup) return
        try {
            restoreDeviceProgress(backup)
            setBackup(undefined)
            setRecord(loadProgress().learnerRecord ?? [])
            setMessage("Progress restored.")
        } catch {
            setMessage("Couldn't restore progress. Try again.")
        }
    }

    const finished = questionsFinished(record)

    return (
        <Screen width="wide" top={<LabTopBar />}>
            <div className="grid gap-6">
                <div className="flex items-center gap-4">
                    <span className="grid size-16 shrink-0 place-items-center rounded-[18px] border-2 border-you bg-you-soft text-you-edge">
                        <UserRound size={32} aria-hidden="true" />
                    </span>
                    <h1 className="editorial-title">Your profile</h1>
                </div>
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
                    <div className="grid min-w-0 gap-6">
                        <label className="grid max-w-sm gap-1 font-bold">
                            Username
                            <input
                                className="min-h-11 rounded-tile border-2 border-rule bg-paper-deep px-3 font-normal text-ink-soft italic"
                                value="demo account"
                                disabled
                            />
                        </label>

                        <section aria-labelledby="your-progress" className="grid gap-3">
                            <h2 id="your-progress" className="editorial-sub">
                                Your progress
                            </h2>
                            <div className="grid gap-3 rounded-[18px] border-2 border-rule bg-surface p-4 shadow-sm">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="inline-flex items-center gap-2 font-bold">
                                        <BookOpenCheck
                                            size={22}
                                            className="text-you-edge"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {finished} {finished === 1 ? "question" : "questions"}{" "}
                                            finished
                                        </span>
                                    </p>
                                    <SnagScore record={record} showEmpty />
                                </div>
                                <XpStreak record={record} today={today} showEmpty />
                            </div>
                        </section>
                    </div>
                    <IdeaShelf record={record} showEmpty />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link to="/classroom" className={buttonVariants({ tone: "quiet" })}>
                        <GraduationCap size={18} aria-hidden="true" />
                        Class tools
                    </Link>
                    <Link to="/about" className={buttonVariants({ tone: "quiet" })}>
                        <Info size={18} aria-hidden="true" />
                        About
                    </Link>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-rule border-t pt-4">
                    <Dialog.Root open={resetOpen} onOpenChange={setResetOpen}>
                        <Dialog.Trigger render={<Button tone="bare" />}>
                            <RotateCcw size={18} aria-hidden="true" />
                            Start over
                        </Dialog.Trigger>
                        <Dialog.Portal>
                            <Dialog.Backdrop className="fixed inset-0 z-20 bg-ink/25" />
                            <Dialog.Popup className="fixed top-1/2 left-1/2 z-30 grid w-[min(26rem,calc(100%-2rem))] -translate-1/2 gap-3 rounded-[18px] border-2 border-rule bg-surface p-5 shadow-lg">
                                <Dialog.Title className="editorial-sub">Start over?</Dialog.Title>
                                <Dialog.Description>
                                    This clears your ideas, scores and drafts on this device.
                                </Dialog.Description>
                                <div className="flex flex-wrap justify-end gap-2">
                                    <Dialog.Close render={<Button tone="quiet" />}>
                                        Cancel
                                    </Dialog.Close>
                                    <Button tone="snag" onClick={startOver}>
                                        Clear progress
                                    </Button>
                                </div>
                            </Dialog.Popup>
                        </Dialog.Portal>
                    </Dialog.Root>
                    {backup ? (
                        <Button tone="quiet" onClick={undo}>
                            <Undo2 size={18} aria-hidden="true" />
                            Undo
                        </Button>
                    ) : null}
                    <output className="text-sm text-ink-soft">{message}</output>
                </div>
            </div>
        </Screen>
    )
}
