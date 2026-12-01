import { Link } from "@tanstack/react-router"
import { ArrowLeft, Landmark } from "lucide-react"
import type { CSSProperties } from "react"
import { useLearnerRecord } from "@/app/lib/use-learner-record"
import { Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"
import { type MapQuestion, type MapTile, mapState } from "./map-state"
import { TrackTile } from "./tile"
import "./track.css"

const rowHeight = 127
const centerY = 37
const mapWidth = 1000
const mapHeight = 224
const desktopCenter = 49
const desktopY = (tile: MapTile) => tile.x + 36

function TrackConnector({
    tiles,
    reached,
    desktop = false
}: {
    tiles: readonly MapTile[]
    reached: number
    desktop?: boolean
}) {
    const interval = desktop ? mapWidth / tiles.length : rowHeight
    const bend = interval / 3
    return (
        <svg
            className="track-connector"
            data-desktop={desktop || undefined}
            aria-hidden="true"
            viewBox={
                desktop ? `0 0 ${mapWidth} ${mapHeight}` : `0 0 100 ${rowHeight * tiles.length}`
            }
            preserveAspectRatio="none"
        >
            {tiles.slice(1).map((tile, index) => {
                const prev = tiles[index]
                if (!prev) return null
                const from = desktop ? interval * (index + 0.5) : centerY + index * rowHeight
                const to = from + interval
                return (
                    <path
                        key={tile.step.id}
                        d={
                            desktop
                                ? `M${from} ${desktopY(prev)} C${from + bend} ${desktopY(prev)} ${to - bend} ${desktopY(tile)} ${to} ${desktopY(tile)}`
                                : `M${prev.x} ${from} C${prev.x} ${from + bend} ${tile.x} ${to - bend} ${tile.x} ${to}`
                        }
                        data-reached={index < reached}
                        vectorEffect="non-scaling-stroke"
                    />
                )
            })}
        </svg>
    )
}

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
                <TrackConnector tiles={tiles} reached={reached} />
                <TrackConnector tiles={tiles} reached={reached} desktop />
                <ol
                    aria-label="Questions"
                    className="track-list"
                    style={{ "--track-count": tiles.length } as CSSProperties}
                >
                    {tiles.map((tile) => (
                        <li key={tile.step.id} style={{ minHeight: rowHeight }}>
                            <div
                                className="track-tile-position"
                                style={
                                    {
                                        "--tile-x": `${tile.x}%`,
                                        "--tile-top": `${((desktopY(tile) - desktopCenter) / mapHeight) * 100}%`
                                    } as CSSProperties
                                }
                            >
                                <TrackTile tile={tile} />
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </Screen>
    )
}
