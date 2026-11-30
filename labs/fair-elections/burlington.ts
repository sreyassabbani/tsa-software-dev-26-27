import type { Election } from "./ballots"

/**
 * Burlington, Vermont mayoral race (March 3, 2009), 8,980 valid ballots in the real race.
 * Published round totals (see `burlingtonSource`):
 * - Round 1: Wright 2,951 | Kiss 2,585 | Montroll 2,063 | Smith 1,306 | Simpson 35 | Write-in 36
 * - Round 2 (top 3 finalists): Wright 3,294 | Kiss 2,981 | Montroll 2,554 (151 exhausted)
 * - Round 3 (final): Kiss 4,313 | Wright 4,061 (606 exhausted in all)
 * - One-on-one: Montroll beat Kiss 4,067-3,477 and Wright 4,597-3,668;
 *   Kiss beat Wright 4,314-4,064.
 *
 * The profile below is RECONSTRUCTED, not the original ballots. It holds only the
 * 8,829 ballots that still marked a finalist in round 2 (8,980 minus 151), and it
 * reproduces the round 2 first-choice counts, the final round (Kiss over Wright)
 * and who beats whom one-on-one. Its own one-on-one counts differ a little from the
 * published ones (for example Montroll over Kiss is 4,027, not 4,067), so the app
 * says "reconstructed" wherever it shows them.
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

/** The ballots the reconstructed profile holds: the real total minus the exhausted. */
export const BURLINGTON_FINALISTS_BALLOTS = BURLINGTON_FINALISTS.groups.reduce(
    (sum, group) => sum + group.count,
    0
)
