import { Dialog } from "@base-ui/react/dialog"
import { createFileRoute, Link } from "@tanstack/react-router"
import {
    ArrowRight,
    CircleCheck,
    CookingPot,
    Drum,
    Hourglass,
    Info,
    Landmark,
    Lock,
    type LucideIcon,
    Pill,
    QrCode,
    Search,
    Users,
    X
} from "lucide-react"
import { type ComponentType, useEffect, useState } from "react"
import { IdeaShelf, questionStatus, SnagScore, WelcomeBack, XpStreak } from "@/app/home/dashboard"
import { type LearnerRecord, localDay } from "@/app/lib/learner-record"
import { loadProgress } from "@/app/lib/progress"
import { CookingArt } from "@/components/art/cooking"
import { GroupDecisionsArt } from "@/components/art/group-decisions"
import { MedicineArt } from "@/components/art/medicine"
import { QrCodesArt } from "@/components/art/qr-codes"
import { RhythmArt } from "@/components/art/rhythm"
import { SearchArt } from "@/components/art/search"
import { SecretsArt } from "@/components/art/secrets"
import { Screen } from "@/components/stage/screen"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { Button, buttonVariants } from "@/components/ui/button"
import { ControlTooltip } from "@/components/ui/icon-button"

export const Route = createFileRoute("/")({ component: Home })

type Question = {
    icon: LucideIcon
    ask: string
}

type IllustratedQuestion = Question & {
    art: ComponentType
    title?: string
    situation: string
    /** The field the learner's own method turns out to belong to. A field, never a method (rule 10). */
    field: string
}

const group = {
    art: GroupDecisionsArt,
    icon: Users,
    ask: "How should a group decide?",
    situation: "Seven friends ranked three dinner spots and need to pick one.",
    field: "Voting theory",
    link: {
        to: "/labs/fair-elections",
        search: { words: undefined, by: undefined }
    }
} as const

const upcoming: readonly (Question | IllustratedQuestion)[] = [
    {
        icon: Lock,
        art: SecretsArt,
        ask: "How do you keep a message secret?",
        situation: "Pass a note across the table while everyone tries to read it.",
        field: "Cryptography"
    },
    {
        icon: QrCode,
        art: QrCodesArt,
        ask: "How does a scratched QR code still scan?",
        title: "Why does this QR code scan?",
        situation: "A smudge covers part of the code, but it still scans.",
        field: "Error correction"
    },
    {
        icon: CookingPot,
        art: CookingArt,
        ask: "How do you get six dishes ready with one oven?",
        title: "Six dishes, one oven?",
        situation: "Dinner is at six, and some dishes must wait for oven space.",
        field: "Scheduling"
    },
    {
        icon: Drum,
        art: RhythmArt,
        ask: "How do you spread claps evenly over a beat?",
        title: "How do you space out claps?",
        situation: "Fit three claps into eight beats so they sound as even as possible.",
        field: "Music theory"
    },
    { icon: Hourglass, ask: "When should you stop looking and say yes?" },
    {
        icon: Pill,
        art: MedicineArt,
        ask: "Did the new treatment actually work?",
        title: "Did the new treatment work?",
        situation: "Some people felt better after taking it, and you want to know why.",
        field: "Clinical trials"
    },
    {
        icon: Search,
        art: SearchArt,
        ask: "Which page should a search engine show first?",
        title: "Which page should show up first?",
        situation: "Lots of pages match your search, and some link to each other.",
        field: "Graph theory"
    },
    { icon: Lock, ask: "How do strangers agree on a secret out loud?" }
]

const upcomingCards = upcoming.filter((question) => "art" in question)

function QuestionCardContent({
    question,
    status,
    progress = "new"
}: {
    question: IllustratedQuestion
    status: "live" | "soon"
    progress?: "new" | "in progress" | "done"
}) {
    const { icon: Icon, art: Art, title = question.ask, situation, field } = question
    const live = status === "live"

    return (
        <>
            <div className="home-card-art">
                <Art />
            </div>
            <div className="home-card-copy">
                <h2 id={live ? "group-question-title" : undefined}>
                    <Icon aria-hidden="true" size={17} />
                    <span>{title}</span>
                </h2>
                <p id={live ? "group-question-situation" : undefined}>{situation}</p>
                <p id={live ? "group-question-field" : undefined} className="home-card-field">
                    <Landmark aria-hidden="true" size={13} />
                    <span>
                        <span className="sr-only">Leads to </span>
                        {field}
                    </span>
                </p>
                {live ? (
                    <span id="group-question-start" className="home-card-status">
                        {progress === "done" ? (
                            <>
                                <CircleCheck aria-hidden="true" size={15} /> Done · Play again
                            </>
                        ) : (
                            <>
                                {progress === "in progress" ? "Continue" : "Start"}{" "}
                                <ArrowRight aria-hidden="true" size={15} />
                            </>
                        )}
                    </span>
                ) : (
                    <span className="home-card-status">Coming soon</span>
                )}
            </div>
        </>
    )
}

function QuestionCards({ record }: { record: LearnerRecord }) {
    return (
        <section aria-label="Questions" className="home-questions">
            <ul className="home-question-list">
                <li>
                    <Link
                        {...group.link}
                        aria-labelledby="group-question-title group-question-start"
                        aria-describedby="group-question-situation group-question-field"
                        className="home-card home-card-live"
                    >
                        <QuestionCardContent
                            question={group}
                            status="live"
                            progress={questionStatus(record, "fair-elections")}
                        />
                    </Link>
                </li>
                {upcomingCards.map((question) => (
                    <li key={question.ask}>
                        <article className="home-card">
                            <QuestionCardContent question={question} status="soon" />
                        </article>
                    </li>
                ))}
            </ul>
        </section>
    )
}

function QuestionSheet() {
    return (
        <Dialog.Root>
            <Dialog.Trigger render={<Button className="home-write" />}>Write yours</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop className="question-backdrop" />
                <Dialog.Popup className="question-sheet">
                    <header className="question-sheet-header">
                        <Dialog.Title>Pick a question</Dialog.Title>
                        <ControlTooltip
                            label="Close"
                            control={
                                <Dialog.Close
                                    aria-label="Close"
                                    className={buttonVariants({
                                        tone: "bare",
                                        className: "min-w-11 px-2"
                                    })}
                                >
                                    <X size={20} aria-hidden="true" />
                                </Dialog.Close>
                            }
                        />
                    </header>
                    <Link
                        {...group.link}
                        className={buttonVariants({ width: "full", className: "question-open" })}
                    >
                        <group.icon size={20} aria-hidden="true" />
                        {group.ask}
                    </Link>
                    <section aria-labelledby="upcoming-questions" className="question-upcoming">
                        <h3 id="upcoming-questions">Coming soon</h3>
                        <ul>
                            {upcoming.map(({ ask, icon: Icon }) => (
                                <li key={ask}>
                                    <Icon size={18} aria-hidden="true" />
                                    {ask}
                                </li>
                            ))}
                        </ul>
                    </section>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

/** Progress lives on the device, so it's read after the first render. */
function useLearnerRecord(): LearnerRecord {
    const [record, setRecord] = useState<LearnerRecord>([])
    useEffect(() => setRecord(loadProgress().learnerRecord ?? []), [])
    return record
}

function Home() {
    const record = useLearnerRecord()
    return (
        <Screen
            className="home-screen"
            width="wide"
            top={
                <nav className="home-nav" aria-label="Main navigation">
                    <ControlTooltip
                        label="About"
                        control={
                            <Link
                                className="nav-link min-w-11 justify-center"
                                to="/about"
                                aria-label="About"
                            >
                                <Info size={20} aria-hidden="true" />
                            </Link>
                        }
                    />
                </nav>
            }
        >
            <section className="home-hero" aria-labelledby="home-title">
                <div className="home-character">
                    <SnagBubble className="home-bubble">
                        Got an idea? I'll find where it breaks.
                    </SnagBubble>
                    <Snag mood="found" size={150} watchPointer />
                </div>
                <div className="home-message">
                    <h1 id="home-title" className="home-title">
                        Every famous idea started as a plain sentence.
                    </h1>
                    <QuestionSheet />
                </div>
            </section>
            {record.length > 0 ? (
                <section className="home-dashboard" aria-label="Your progress">
                    <WelcomeBack record={record} />
                    <div className="home-dashboard-stats">
                        <XpStreak record={record} today={localDay(new Date())} />
                        <SnagScore record={record} />
                    </div>
                </section>
            ) : null}
            <QuestionCards record={record} />
            {record.length > 0 ? (
                <section className="home-ideas">
                    <IdeaShelf record={record} />
                </section>
            ) : null}
        </Screen>
    )
}
