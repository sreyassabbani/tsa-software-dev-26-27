/**
 * Real-world 2024 NCAA Men's Basketball Elite Eight, Final Four, and Championship games
 * modeled as a directed graph where every loss points to the winning team, following
 * BYU ACME's PageRank NCAA basketball exercise.
 */
import type { NodePos } from "./cases"
import type { WebGraph } from "./graph"

export type BasketballGame = {
    readonly round: "Elite Eight" | "Final Four" | "Championship"
    readonly winner: string
    readonly winnerScore: number
    readonly loser: string
    readonly loserScore: number
}

export const ncaa2024Games: readonly BasketballGame[] = [
    { round: "Elite Eight", winner: "UConn", winnerScore: 77, loser: "Illinois", loserScore: 52 },
    { round: "Elite Eight", winner: "Alabama", winnerScore: 89, loser: "Clemson", loserScore: 82 },
    { round: "Elite Eight", winner: "Purdue", winnerScore: 72, loser: "Tennessee", loserScore: 66 },
    { round: "Elite Eight", winner: "NC State", winnerScore: 76, loser: "Duke", loserScore: 64 },
    { round: "Final Four", winner: "UConn", winnerScore: 86, loser: "Alabama", loserScore: 72 },
    { round: "Final Four", winner: "Purdue", winnerScore: 63, loser: "NC State", loserScore: 50 },
    { round: "Championship", winner: "UConn", winnerScore: 75, loser: "Purdue", loserScore: 60 }
]

export const ncaa2024Web: WebGraph = {
    pages: ["UConn", "Purdue", "Alabama", "NC State", "Illinois", "Clemson", "Tennessee", "Duke"],
    links: {
        UConn: [],
        Purdue: ["UConn"],
        Alabama: ["UConn"],
        "NC State": ["Purdue"],
        Illinois: ["UConn"],
        Clemson: ["Alabama"],
        Tennessee: ["Purdue"],
        Duke: ["NC State"]
    },
    spamPages: [],
    trustedTop: "UConn"
}

export const ncaa2024Positions: Readonly<Record<string, NodePos>> = {
    UConn: { x: 180, y: 34 },
    Alabama: { x: 76, y: 108 },
    Illinois: { x: 180, y: 118 },
    Purdue: { x: 284, y: 108 },
    Clemson: { x: 46, y: 194 },
    Duke: { x: 144, y: 198 },
    "NC State": { x: 234, y: 194 },
    Tennessee: { x: 318, y: 194 }
}

export const ncaa2024Source = {
    label: "BYU ACME, The PageRank Algorithm (NCAA basketball) · 2024 NCAA Men's Tournament",
    url: "https://labs.acme.byu.edu/Volume1/PageRank/PageRank.html"
} as const
