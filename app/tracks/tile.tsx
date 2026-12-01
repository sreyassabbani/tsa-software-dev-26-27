import { Popover } from "@base-ui/react/popover"
import { Link } from "@tanstack/react-router"
import type { FileRouteTypes } from "@/app/routeTree.gen"
import { IsoTile, type IsoTileState } from "@/components/stage/iso-tile"
import { Snag } from "@/components/stage/snag"
import { defaultStepIcon, stepIcons } from "./icons"
import type { MapTile } from "./map-state"
import "./tile.css"

function tileAppearance({ capstone, next, status }: MapTile): IsoTileState {
    if (capstone) return status === "done" ? "capstone-done" : "capstone"
    if (status === "done" || status === "soon") return status
    return next ? "next" : "live"
}

export function TrackTile({ tile }: { tile: MapTile }) {
    const { step, status, capstone, next } = tile
    const state = tileAppearance(tile)
    const label =
        status === "soon"
            ? "Coming soon"
            : status === "done"
              ? "Done"
              : status === "in progress"
                ? "Continue"
                : "Start"
    const name = `${step.title} ${label}`
    const content = (
        <>
            <span className="track-tile-art" aria-hidden="true">
                {next ? <span className="track-tile-glow" /> : null}
                <span className="track-tile-slab">
                    <IsoTile state={state} icon={stepIcons[step.id] ?? defaultStepIcon} />
                </span>
                {next ? (
                    <Snag size={44} mood="thinking" watchPointer className="track-tile-snag" />
                ) : null}
            </span>
            <span className="track-tile-title">{step.title}</span>
            {next || status === "done" || (capstone && status === "soon") ? (
                <span className="track-tile-label">{label}</span>
            ) : null}
        </>
    )
    const attributes = {
        className: "track-tile",
        "data-capstone": capstone || undefined,
        "data-next": next || undefined,
        "aria-label": name
    }

    if (step.lab.kind === "live") {
        // The shared data declares lab URLs without depending on the app's generated router.
        const route = step.lab.route as Extract<FileRouteTypes["to"], `/labs/${string}`>
        return (
            <Link {...attributes} to={route}>
                {content}
            </Link>
        )
    }
    return (
        <Popover.Root>
            <Popover.Trigger {...attributes}>{content}</Popover.Trigger>
            <Popover.Portal>
                <Popover.Positioner sideOffset={8} className="track-popover-positioner">
                    <Popover.Popup className="track-popover">
                        <Popover.Title>Coming soon</Popover.Title>
                        <Popover.Description>{step.situation}</Popover.Description>
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    )
}
