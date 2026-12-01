import { Link } from "@tanstack/react-router"
import { ArrowLeft, Landmark } from "lucide-react"
import { useLearnerRecord } from "@/app/lib/use-learner-record"
import { Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"
import { type MapQuestion, mapState } from "./map-state"
import { TrackTile } from "./tile"
import "./track.css"

const rowHeight = 132
const centerY = 37

export function TrackPage({ track }: { track: { field: string; steps: readonly MapQuestion[] } }) {
    const record = useLearnerRecord()
    const { tiles, done, reached } = mapState(track.steps, record)

    return (
        <Screen
            className="track-screen"
            top={
                <Link
                    to="/"
                    className={buttonVariants({ tone: "bare", className: "justify-self-start" })}
                >
                    <ArrowLeft size={18} aria-hidden="true" />
                    Home
                </Link>
            }
        >
            <header className="track-heading">
                <h1>
                    <Landmark aria-hidden="true" size={29} />
                    {track.field}
                </h1>
                <p aria-hidden="true">
                    {done} of {tiles.length} done
                </p>
                <progress
                    value={done}
                    max={tiles.length}
                    aria-label={`${done} of ${tiles.length} done`}
                />
            </header>
            <div className="track-map">
                <div className="track-grid" aria-hidden="true" />
                <svg
                    className="track-connector"
                    aria-hidden="true"
                    viewBox={`0 0 100 ${rowHeight * tiles.length}`}
                    preserveAspectRatio="none"
                >
                    {tiles.slice(1).map(({ x, step }, index) => {
                        const prev = tiles[index]
                        if (!prev) return null
                        const y = centerY + index * rowHeight
                        const bend = rowHeight / 3
                        return (
                            <path
                                key={step.id}
                                d={`M${prev.x} ${y} C${prev.x} ${y + bend} ${x} ${y + rowHeight - bend} ${x} ${y + rowHeight}`}
                                data-reached={index < reached}
                                vectorEffect="non-scaling-stroke"
                            />
                        )
                    })}
                </svg>
                <ol aria-label="Questions" className="track-list">
                    {tiles.map((tile) => (
                        <li key={tile.step.id} style={{ minHeight: rowHeight }}>
                            <div className="track-tile-position" style={{ left: `${tile.x}%` }}>
                                <TrackTile tile={tile} />
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </Screen>
    )
}
