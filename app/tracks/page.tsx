import { Link } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"
import { liveQuestions, upcomingQuestions } from "@/app/home/questions"
import { useLearnerRecord } from "@/app/lib/use-learner-record"
import { Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"
import { type MapQuestion, type MapTile, mapState } from "./map-state"
import { QuestionOpening } from "./opening"
import { TrackTile } from "./tile"
import "./track.css"

const questions = [...liveQuestions, ...upcomingQuestions]

export function TrackPage({
    track
}: {
    track: { id: string; field: string; summary: string; steps: readonly MapQuestion[] }
}) {
    const record = useLearnerRecord()
    const { tiles, done, featured } = mapState(track.steps, record)
    const art =
        featured?.step === track.steps[0]
            ? questions.find(({ trackId }) => trackId === track.id)?.art
            : undefined
    const mapFirst = !featured || featured.status === "done"
    const map = (
        <FieldQuestions
            field={track.field}
            summary={track.summary}
            tiles={tiles}
            done={done}
            featured={featured}
            primary={mapFirst}
        />
    )

    return (
        <Screen
            className="track-screen"
            width="wide"
            top={
                <Link
                    to="/"
                    className={buttonVariants({
                        tone: "bare",
                        className: "justify-self-start px-0"
                    })}
                >
                    <ArrowLeft size={18} aria-hidden="true" />
                    All questions
                </Link>
            }
        >
            <div className="track-layout">
                {mapFirst ? map : null}
                {featured ? <QuestionOpening tile={featured} art={art} /> : null}
                {mapFirst ? null : map}
            </div>
        </Screen>
    )
}

function FieldQuestions({
    field,
    summary,
    tiles,
    done,
    featured,
    primary
}: {
    field: string
    summary: string
    tiles: readonly MapTile[]
    done: number
    featured: MapTile | undefined
    primary: boolean
}) {
    const Heading = primary ? "h1" : "h2"
    const progress = `${done} of ${tiles.length} done`

    return (
        <section
            id="field-questions"
            className="track-map"
            aria-labelledby="field-title"
            tabIndex={-1}
        >
            <header className="track-map-header">
                <Heading id="field-title">{field}</Heading>
                <p>{summary}</p>
                {tiles.length > 0 ? (
                    <div className="track-progress">
                        <span aria-hidden="true">{progress}</span>
                        <progress value={done} max={tiles.length} aria-label={progress} />
                    </div>
                ) : null}
            </header>
            <ol aria-label="Questions" className="track-list">
                {tiles.map((tile) => (
                    <TrackTile key={tile.step.id} tile={tile} featured={tile === featured} />
                ))}
            </ol>
        </section>
    )
}
