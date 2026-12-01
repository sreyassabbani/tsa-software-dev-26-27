import { createLucideIcon } from "lucide-react"

export const DinnerTable = createLucideIcon("dinner-table", [
    ["circle", { cx: 12, cy: 12, r: 6.5, key: "table" }],
    ["circle", { cx: 12, cy: 12, r: 2, key: "plate" }],
    ["path", { d: "M10 2.5h4M3 16l2 3m16-3-2 3", key: "seats" }]
])

export const FoldedNote = createLucideIcon("folded-note", [
    ["rect", { x: 3, y: 10, width: 18, height: 11, rx: 2, key: "envelope" }],
    ["path", { d: "m3 12 9 5 9-5M7 10V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v5m-6-3h2", key: "note" }]
])

export const SmudgedCode = createLucideIcon("smudged-code", [
    ["rect", { x: 3, y: 3, width: 6, height: 6, rx: 1, key: "top-left" }],
    ["rect", { x: 15, y: 3, width: 6, height: 6, rx: 1, key: "top-right" }],
    ["rect", { x: 3, y: 15, width: 6, height: 6, rx: 1, key: "bottom-left" }],
    ["path", { d: "M12 12h3m-2 6 4-4a2.1 2.1 0 0 1 3 3l-4 4", key: "smudge" }]
])

export const Oven = createLucideIcon("oven", [
    ["rect", { x: 3, y: 3, width: 18, height: 16, rx: 2, key: "body" }],
    ["rect", { x: 7, y: 10, width: 10, height: 5, rx: 1, key: "window" }],
    ["path", { d: "M7 6.5h.01m3.49 0h.01m4.49 0h2M6 19v2m12-2v2", key: "controls-and-feet" }]
])

export const ClappingHands = createLucideIcon("clapping-hands", [
    [
        "path",
        {
            d: "m6 21-3-5a2 2 0 0 1 3-2l1 1-1-5a1.5 1.5 0 0 1 3-.6l1 5 1-3a1.5 1.5 0 0 1 3 .6l-1 5a5 5 0 0 1-3 4",
            key: "front-hand"
        }
    ],
    [
        "path",
        {
            d: "m16 9 1-2a1.5 1.5 0 0 1 3 1l-1 4 1-1a1.5 1.5 0 0 1 2 2l-3 5-1 3M10 3v2m4-2-1 2",
            key: "back-hand-and-rays"
        }
    ]
])

export const BlisterPack = createLucideIcon("blister-pack", [
    [
        "path",
        {
            d: "M14 9V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h4M7 7h3m-3 5h3m-3 4h.01",
            key: "pack"
        }
    ],
    [
        "rect",
        {
            x: 11,
            y: 13,
            width: 10,
            height: 6,
            rx: 3,
            transform: "rotate(-40 16 16)",
            key: "capsule"
        }
    ],
    ["path", { d: "m14 14 4 4", key: "capsule-seam" }]
])

export const PageSearch = createLucideIcon("page-search", [
    ["path", { d: "M20 8H3m6 11H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v5", key: "page" }],
    ["circle", { cx: 15, cy: 15, r: 4, key: "lens" }],
    ["path", { d: "m18 18 3 3", key: "handle" }]
])
