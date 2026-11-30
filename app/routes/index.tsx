import { createFileRoute, Link } from "@tanstack/react-router"
import { Screen } from "@/components/stage/screen"
import { PRODUCT_NAME } from "@/lib/site"

export const Route = createFileRoute("/")({ component: Home })

type Question = {
    readonly ask: string
    /** One concrete situation, so the question has something to hold on to. */
    readonly situation: string
    /** Only questions whose lab meets the bar in docs/interaction.md get a link. */
    readonly to?: string
}

/** Equal weight on purpose: the start page never picks an interest for the learner (AGENTS.md rule 14). */
const questions: readonly Question[] = [
    {
        ask: "How should a group decide?",
        situation: "Seven friends each ranked three places for dinner. They need one.",
        to: "/labs/fair-elections"
    },
    {
        ask: "How do you keep a message secret?",
        situation: "Pass a note through a room where everyone is trying to read it."
    },
    {
        ask: "How does a scratched QR code still scan?",
        situation: "A smudge covers part of the code, and the phone still reads it."
    },
    {
        ask: "How do you get six dishes ready with one oven?",
        situation: "Everyone sits down at six. Some dishes can't start until others finish."
    },
    {
        ask: "How do you spread claps evenly over a beat?",
        situation: "Three claps, eight beats. Where do they go so it sounds even?"
    },
    {
        ask: "When should you stop looking and say yes?",
        situation: "You see apartments one at a time, and each offer is gone by the next viewing."
    },
    {
        ask: "Did the new treatment actually work?",
        situation:
            "Some people felt better after taking it. How would you know it was the treatment?"
    },
    {
        ask: "Which page should a search engine show first?",
        situation:
            "Millions of pages match, and some of them link to each other just to look popular."
    },
    {
        ask: "How do strangers agree on a secret out loud?",
        situation: "Two people have to settle on a password while everyone listens."
    }
]

const steps = [
    "You pick a question and write your own answer, in plain words.",
    "Reframe turns your words into steps and runs them, so you can watch exactly what your idea does.",
    "Then it looks for a situation where your idea goes wrong, and you get to fix it.",
    "At the end you meet the person who had the same idea first, and see where it's used today."
]

function Home() {
    return (
        <Screen
            className="home-screen"
            width="wide"
            top={
                <nav className="top-bar" aria-label="Main navigation">
                    <span className="brand-link">{PRODUCT_NAME}</span>
                    <Link className="nav-link" to="/about">
                        About
                    </Link>
                </nav>
            }
        >
            <section className="home-lead" aria-labelledby="home-title">
                <h1 id="home-title" className="home-title">
                    How would you solve it?
                </h1>
                <p className="home-intro">
                    Pick a question below and answer it your own way. There's no lesson first and no
                    list of methods to choose from. You come up with the idea, and Reframe shows you
                    what it really does.
                </p>
            </section>

            <section aria-label="Questions" className="question-grid">
                {questions.map((question) =>
                    question.to ? (
                        <a className="question-card" href={question.to} key={question.ask}>
                            <span className="question-ask">{question.ask}</span>
                            <span className="question-situation">{question.situation}</span>
                            <span className="question-status question-ready">
                                Start <span aria-hidden="true">→</span>
                            </span>
                        </a>
                    ) : (
                        <div className="question-card question-later" key={question.ask}>
                            <span className="question-ask">{question.ask}</span>
                            <span className="question-situation">{question.situation}</span>
                            <span className="question-status">Coming soon</span>
                        </div>
                    )
                )}
            </section>

            <section className="home-section" aria-labelledby="how-heading">
                <h2 id="how-heading" className="editorial-sub">
                    What happens when you start
                </h2>
                <ol className="how-steps">
                    {steps.map((step) => (
                        <li key={step}>{step}</li>
                    ))}
                </ol>
            </section>
        </Screen>
    )
}
