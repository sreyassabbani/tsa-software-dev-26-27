import { Link } from "@tanstack/react-router"
import { ArrowDown, ArrowRight, Clock3, PenLine, ScanSearch, Wrench } from "lucide-react"
import type { ComponentType } from "react"
import type { FileRouteTypes } from "@/app/routeTree.gen"
import { IsoTile } from "@/components/stage/iso-tile"
import { buttonVariants } from "@/components/ui/button"
import { defaultStepIcon, stepIcons } from "./icons"
import type { MapTile } from "./map-state"

const actions = {
    new: "Let me try",
    "in progress": "Continue my idea",
    done: "See my idea"
}

export function QuestionOpening({ tile, art: Art }: { tile: MapTile; art?: ComponentType }) {
    const { step, status } = tile
    const { lab } = step
    const action = status === "soon" ? undefined : actions[status]
    const Heading = status === "done" ? "h2" : "h1"

    return (
        <section className="track-opening" aria-labelledby="opening-title" data-status={status}>
            <div className="track-intro">
                <div className="track-intro-copy">
                    <Heading id="opening-title">{step.title}</Heading>
                    <p>{step.situation}</p>
                </div>
                <div className="track-art" data-scene={Art ? "" : undefined}>
                    {Art ? (
                        <Art />
                    ) : (
                        <IsoTile
                            state={status === "new" || status === "in progress" ? "next" : status}
                            icon={stepIcons[step.id] ?? defaultStepIcon}
                            size={136}
                        />
                    )}
                </div>
            </div>
            {lab.kind === "live" && action ? (
                <>
                    {status !== "done" ? (
                        <ol className="track-loop" aria-label="What you'll do">
                            <li>
                                <PenLine aria-hidden="true" size={22} />
                                Write your idea
                            </li>
                            <li>
                                <ScanSearch aria-hidden="true" size={22} />
                                Snag tests it
                            </li>
                            <li>
                                <Wrench aria-hidden="true" size={22} />
                                Fix it
                            </li>
                        </ol>
                    ) : null}
                    <div className="track-actions">
                        <Link
                            to={lab.route as Extract<FileRouteTypes["to"], `/labs/${string}`>}
                            className={buttonVariants({ className: "track-begin" })}
                        >
                            {action}
                            <ArrowRight aria-hidden="true" size={20} />
                        </Link>
                        {status === "new" ? (
                            <span className="track-time">
                                <Clock3 aria-hidden="true" size={16} />
                                About 6 min
                            </span>
                        ) : null}
                    </div>
                </>
            ) : (
                <p className="track-preview">Coming soon</p>
            )}
            {status !== "done" ? (
                <a className="track-jump" href="#field-questions">
                    See all questions <ArrowDown aria-hidden="true" size={16} />
                </a>
            ) : null}
        </section>
    )
}
