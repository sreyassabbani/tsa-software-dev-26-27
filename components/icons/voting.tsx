import { createLucideIcon } from "lucide-react"

export const RankedBallot = createLucideIcon("ranked-ballot", [
    ["rect", { x: 4, y: 2, width: 16, height: 20, rx: 2, key: "card" }],
    ["path", { d: "m7 7 1 1 2-2m3 1h4M8 12h9m-9 5h9", key: "ranks" }]
])

export const CrossedOutPlace = createLucideIcon("crossed-out-place", [
    ["rect", { x: 2, y: 7, width: 20, height: 10, rx: 2, key: "place" }],
    ["path", { d: "M6 12h12M4 20 20 4", key: "strike" }]
])

export const TwoPlaces = createLucideIcon("two-places", [
    ["rect", { x: 2, y: 5, width: 7, height: 14, rx: 2, key: "left" }],
    ["rect", { x: 15, y: 5, width: 7, height: 14, rx: 2, key: "right" }],
    ["path", { d: "m10 10 2 2-2 2m4-4-2 2 2 2", key: "compare" }]
])
