import { Link } from "@tanstack/react-router"
import { ArrowRight, CircleCheck } from "lucide-react"
import type { FileRouteTypes } from "@/app/routeTree.gen"
import { IsoTile, type IsoTileState } from "@/components/stage/iso-tile"
import { buttonVariants } from "@/components/ui/button"
import { defaultStepIcon, stepIcons } from "./icons"
import type { MapTile } from "./map-state"
import "./tile.css"

const labels = { new: "Ready now", "in progress": "In progress", done: "Done", soon: "Coming soon" }

export function TrackTile({ tile, featured }: { tile: MapTile; featured: boolean }) {
    const { step, status } = tile
    const state: IsoTileState =
        status === "new" || status === "in progress" ? (featured ? "next" : "live") : status
    const label = labels[status]

    return (
        <li className="track-tile" data-featured={featured || undefined} data-status={status}>
            <span className="track-tile-art">
                <IsoTile state={state} icon={stepIcons[step.id] ?? defaultStepIcon} size={56} />
            </span>
            <div className="track-tile-copy">
                <span className="track-tile-label">
                    {status === "done" ? <CircleCheck aria-hidden="true" size={14} /> : null}
                    {label}
                </span>
                <h3>{step.title}</h3>
                <p>{step.situation}</p>
                {step.lab.kind === "live" && !featured ? (
                    <Link
                        to={step.lab.route as Extract<FileRouteTypes["to"], `/labs/${string}`>}
                        className={buttonVariants({ tone: "bare", className: "px-0" })}
                        aria-label={`Open ${step.title}`}
                    >
                        Open <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                ) : null}
            </div>
        </li>
    )
}
