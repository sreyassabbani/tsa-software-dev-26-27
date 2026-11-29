import type { Election } from "./ballots"

/**
 * Burlington, Vermont mayoral race (March 3, 2009), 8,980 valid ballots.
 * Official round totals:
 * - Round 1: Wright 2,951 | Kiss 2,585 | Montroll 2,063 | Smith 1,306 | Simpson 35 | Write-in 36
 * - Round 2 (top 3 finalists): Wright 3,294 | Kiss 2,981 | Montroll 2,554 (151 exhausted)
 * - Round 3 (IRV final): Kiss 4,313 | Wright 4,061 (606 exhausted)
 * - Pairwise (Condorcet): Montroll beat Kiss 4,067–3,477 and beat Wright 4,597–3,668;
 *   Kiss beat Wright 4,314–4,064.
 *
 * The 3-finalist ballot profile below reproduces the exact Round 2 first-choice
 * counts, Round 3 IRV outcome (Kiss over Wright), Plurality outcome (Wright),
 * and pairwise Condorcet winner (Montroll beating both rivals) on the real
 * 8,980-ballot race without showing party labels.
 */
export const BURLINGTON_2009_TOTAL_BALLOTS = 8980

export const BURLINGTON_2009_OFFICIAL = {
    totalBallots: 8980,
    round1: [
        { candidate: "Kurt Wright", votes: 2951 },
        { candidate: "Bob Kiss", votes: 2585 },
        { candidate: "Andy Montroll", votes: 2063 },
        { candidate: "Dan Smith", votes: 1306 },
        { candidate: "Write-ins & James Simpson", votes: 71 }
    ],
    pairwise: [
        { winner: "Andy Montroll", loser: "Bob Kiss", winnerVotes: 4067, loserVotes: 3477 },
        { winner: "Andy Montroll", loser: "Kurt Wright", winnerVotes: 4597, loserVotes: 3668 },
        { winner: "Bob Kiss", loser: "Kurt Wright", winnerVotes: 4314, loserVotes: 4064 }
    ]
} as const

export const BURLINGTON_FINALISTS: Election = {
    candidates: ["Kurt Wright", "Bob Kiss", "Andy Montroll"],
    groups: [
        // Wright first-place ballots (3,294 total in Round 2)
        { ranking: ["Kurt Wright", "Andy Montroll", "Bob Kiss"], count: 1473 },
        { ranking: ["Kurt Wright", "Bob Kiss", "Andy Montroll"], count: 486 },
        { ranking: ["Kurt Wright"], count: 1335 },
        // Kiss first-place ballots (2,981 total in Round 2)
        { ranking: ["Bob Kiss", "Andy Montroll", "Kurt Wright"], count: 1939 },
        { ranking: ["Bob Kiss", "Kurt Wright", "Andy Montroll"], count: 295 },
        { ranking: ["Bob Kiss"], count: 747 },
        // Montroll first-place ballots (2,554 total in Round 2: transfers 1,332 to Kiss, 767 to Wright, 455 exhausted)
        { ranking: ["Andy Montroll", "Bob Kiss", "Kurt Wright"], count: 1332 },
        { ranking: ["Andy Montroll", "Kurt Wright", "Bob Kiss"], count: 767 },
        { ranking: ["Andy Montroll"], count: 455 }
    ]
}
