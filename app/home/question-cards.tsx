import { Link } from "@tanstack/react-router"
import { ArrowRight, ChevronRight, CircleCheck } from "lucide-react"
import { type LearnerRecord, questionStatus } from "@/app/lib/learner-record"
import { tracks } from "@/labs/pathways/tracks"
import { type IllustratedQuestion, liveQuestions, upcomingQuestions } from "./questions"

const fieldsById = new Map(tracks.map(({ id, field }) => [id, field]))

type Availability = { kind: "live"; progress: ReturnType<typeof questionStatus> } | { kind: "soon" }

function QuestionCard({
    question,
    availability
}: {
    question: IllustratedQuestion
    availability: Availability
}) {
    const { art: Art, icon: Icon, title, situation, trackId } = question
    const live = availability.kind === "live"

    return (
        <Link
            to="/tracks/$trackId"
            params={{ trackId }}
            aria-labelledby={`${trackId}-question-title ${trackId}-question-status`}
            aria-describedby={`${trackId}-question-situation ${trackId}-question-field`}
            className="home-card"
        >
            <div className="home-card-art">
                <Art />
            </div>
            <div className="home-card-copy">
                <p id={`${trackId}-question-field`} className="home-card-field">
                    <Icon aria-hidden="true" size={16} />
                    <span className="sr-only">Leads to </span>
                    {fieldsById.get(trackId)}
                </p>
                <h3 id={`${trackId}-question-title`}>{title}</h3>
                <p id={`${trackId}-question-situation`} className="home-card-situation">
                    {situation}
                </p>
                <span id={`${trackId}-question-status`} className="home-card-status">
                    {live ? (
                        availability.progress === "done" ? (
                            <>
                                <CircleCheck aria-hidden="true" size={15} /> Play again
                            </>
                        ) : (
                            <>
                                {availability.progress === "in progress" ? "Continue" : "Start"}
                                <ArrowRight aria-hidden="true" size={16} />
                            </>
                        )
                    ) : (
                        <>
                            <span className="sr-only">Coming soon · </span>
                            Preview <ChevronRight aria-hidden="true" size={15} />
                        </>
                    )}
                </span>
            </div>
        </Link>
    )
}

export function QuestionCards({ record }: { record: LearnerRecord }) {
    return (
        <div className="home-questions">
            <section aria-labelledby="live-questions" className="home-question-group home-live">
                <h2 id="live-questions">Pick a question</h2>
                <ul className="home-question-grid">
                    {liveQuestions.map((question) => (
                        <li key={question.trackId}>
                            <QuestionCard
                                question={question}
                                availability={{
                                    kind: "live",
                                    progress: questionStatus(
                                        record,
                                        question.link.to.slice("/labs/".length)
                                    )
                                }}
                            />
                        </li>
                    ))}
                </ul>
            </section>
            <section aria-labelledby="soon-questions" className="home-question-group home-soon">
                <h2 id="soon-questions">Coming soon</h2>
                <ul className="home-question-grid">
                    {upcomingQuestions.map((question) => (
                        <li key={question.trackId}>
                            <QuestionCard question={question} availability={{ kind: "soon" }} />
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    )
}
