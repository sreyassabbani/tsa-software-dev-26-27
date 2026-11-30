import { Dialog } from "@base-ui/react/dialog"
import { createFileRoute, Link } from "@tanstack/react-router"
import {
    CookingPot,
    Drum,
    Hourglass,
    Info,
    Lock,
    Pill,
    QrCode,
    Search,
    Users,
    X
} from "lucide-react"
import { useId, useState } from "react"
import { Screen } from "@/components/stage/screen"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { Button, buttonVariants } from "@/components/ui/button"

import { ControlTooltip } from "@/components/ui/icon-button"

export const Route = createFileRoute("/")({ component: Home })

const group = {
    topic: "Group decisions",
    icon: Users,
    ask: "How should a group decide?",
    link: {
        to: "/labs/fair-elections",
        search: { words: undefined, by: undefined }
    }
} as const

const upcoming = [
    { topic: "Secrets", icon: Lock, ask: "How do you keep a message secret?" },
    { topic: "QR codes", icon: QrCode, ask: "How does a scratched QR code still scan?" },
    { topic: "Cooking", icon: CookingPot, ask: "How do you get six dishes ready with one oven?" },
    { topic: "Rhythm", icon: Drum, ask: "How do you spread claps evenly over a beat?" },
    { topic: null, icon: Hourglass, ask: "When should you stop looking and say yes?" },
    { topic: "Medicine", icon: Pill, ask: "Did the new treatment actually work?" },
    { topic: "Search", icon: Search, ask: "Which page should a search engine show first?" },
    { topic: null, icon: Lock, ask: "How do strangers agree on a secret out loud?" }
]

function TopicStrip() {
    const hintId = useId()
    const [activeHint, setActiveHint] = useState<string | null>(null)

    return (
        <nav aria-label="Topics" className="home-topics">
            <span className="sr-only" id={hintId}>
                Coming soon
            </span>
            <ul>
                <li>
                    <Link
                        className="home-topic home-topic-live"
                        aria-label={group.topic}
                        {...group.link}
                    >
                        <group.icon size={21} aria-hidden="true" />
                    </Link>
                    <span className="home-topic-hint" aria-hidden="true">
                        {group.topic}
                    </span>
                </li>
                {upcoming.map(({ topic, icon: Icon }) =>
                    topic ? (
                        <li key={topic}>
                            <button
                                type="button"
                                className="home-topic"
                                aria-label={topic}
                                aria-describedby={hintId}
                                data-show-hint={activeHint === topic ? "" : undefined}
                                onClick={() => setActiveHint(activeHint === topic ? null : topic)}
                                onBlur={() => setActiveHint(null)}
                            >
                                <Icon size={21} aria-hidden="true" />
                            </button>
                            <span className="home-topic-hint" aria-hidden="true">
                                {topic} · Coming soon
                            </span>
                        </li>
                    ) : null
                )}
            </ul>
        </nav>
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

function Home() {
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
                    <Snag mood="found" size={150} />
                </div>
                <div className="home-message">
                    <h1 id="home-title" className="home-title">
                        Every famous idea started as a plain sentence.
                    </h1>
                    <QuestionSheet />
                </div>
            </section>
            <TopicStrip />
        </Screen>
    )
}
