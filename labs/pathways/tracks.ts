/**
 * A track is the road through one field: everyday questions in order, each a lab, ending
 * on the field's most famous idea. The start page shows one card per track (its first
 * question); the track page shows the whole road. Hand-written, like pathways.
 *
 * Titles are questions from life. They never name the method the lab leads to (rule 10):
 * `idea` is for reviewers and the reveal, not the tile.
 */
import { toussaint } from "../clap-patterns/history"
import { arrow, borda, bramsFishburn } from "../fair-elections/history"
import { brinPage } from "../ranking-web/history"
import { galeShapley } from "../school-match/history"
import { bellaso, caesar, oneTimePad } from "../secret-messages/history"
import { diffieHellman } from "../secrets-in-public/history"
import { huffman } from "../shorter-messages/history"
import { hamming, reedSolomon } from "../torn-qr/history"
import { fisher } from "../treatment-comparison/history"
import { namesIdea, type Source } from "./pathway"

export type TrackStepLab =
    /** At the flagship bar and linked from the tile. */
    | { readonly kind: "live"; readonly route: `/labs/${string}` }
    /** Not built, or built but not at the flagship bar yet. */
    | { readonly kind: "soon"; readonly issue?: number }

export type TrackStep = {
    readonly id: string
    /** On the tile. Six words or fewer, a question or situation from life. */
    readonly title: string
    /** Shown on the field map. One sentence. */
    readonly situation: string
    readonly lab: TrackStepLab
    /** The method the learner ends up inventing. Never on the tile. */
    readonly idea: string
    /** Required before a step goes live (rule 6). */
    readonly source?: Source
}

export type Track = {
    /** Matches the start-page card and its art: "group-decisions". */
    readonly id: string
    /** The field the questions lead to: "Voting theory". A field, never a method. */
    readonly field: string
    /** Connects the first situation to the others without giving away the method. */
    readonly summary: string
    readonly steps: readonly TrackStep[]
}

const cite = (item: { readonly by: string; readonly source: string; readonly label?: string }) =>
    ({
        label: item.label ?? item.by,
        url: item.source,
        checked: "needs-human"
    }) as const satisfies Source

const doi = (label: string, url: string): Source => ({ label, url, checked: "needs-human" })

export const tracks: readonly Track[] = [
    {
        id: "group-decisions",
        field: "Voting theory",
        summary:
            "Explore what makes a vote fair, from picking dinner to sharing seats in Congress.",
        steps: [
            {
                id: "dinner",
                title: "Seven friends, one dinner",
                situation: "Seven friends ranked three dinner spots and need to pick one.",
                lab: { kind: "live", route: "/labs/fair-elections" },
                idea: "Borda count",
                source: cite(borda)
            },
            {
                id: "t-shirts",
                title: "Five designs, only yes or no",
                situation: "The club picks a T-shirt, and each ballot only says yes or no.",
                lab: { kind: "soon" },
                idea: "Approval voting",
                source: cite(bramsFishburn)
            },
            {
                id: "judges",
                title: "One judge is playing favorites",
                situation: "Nine judges score each skater, and one wants a friend to win.",
                lab: { kind: "soon" },
                idea: "Median scoring"
            },
            {
                id: "seats",
                title: "Fifty states, 435 seats",
                situation: "Every state needs whole seats in Congress, in fair proportion.",
                lab: { kind: "soon" },
                idea: "Apportionment"
            },
            {
                id: "perfect-vote",
                title: "Can any vote be perfectly fair?",
                situation: "List what a fair vote must never do, then try to build one.",
                lab: { kind: "soon" },
                idea: "Arrow's impossibility theorem",
                source: cite(arrow)
            }
        ]
    },
    {
        id: "secrets",
        field: "Cryptography",
        summary:
            "Find out what it takes to keep a secret, from passing a note to talking in public.",
        steps: [
            {
                id: "note",
                title: "Pass a note across the table",
                situation: "Get a note to Maya across the table without Dad reading it.",
                lab: { kind: "live", route: "/labs/telegram" },
                idea: "Substitution cipher",
                source: cite(caesar)
            },
            {
                id: "counted",
                title: "A spy counts every letter",
                situation: "Your note was cracked by counting which letters show up most.",
                lab: { kind: "soon" },
                idea: "Polyalphabetic cipher",
                source: cite(bellaso)
            },
            {
                id: "unbreakable",
                title: "Could a code be unbreakable?",
                situation: "The spy has every note you ever sent and years to work on them.",
                lab: { kind: "soon" },
                idea: "One-time pad",
                source: cite(oneTimePad)
            },
            {
                id: "out-loud",
                title: "Agree on a secret out loud",
                situation: "Two strangers must share a key while everyone listens.",
                lab: { kind: "soon" },
                idea: "Diffie–Hellman key exchange",
                source: cite(diffieHellman)
            }
        ]
    },
    {
        id: "qr-codes",
        field: "Error correction",
        summary: "Find out how messages survive damage, from a smudged code to a crackly line.",
        steps: [
            {
                id: "smudge",
                title: "Why does this QR code scan?",
                situation: "A smudge covers part of the code, but it still scans.",
                lab: { kind: "live", route: "/labs/torn-qr" },
                idea: "Hamming parity checks",
                source: cite(hamming)
            },
            {
                id: "beeps",
                title: "Every beep costs a second",
                situation: "Send a message by beeps as fast as you can.",
                lab: { kind: "soon" },
                idea: "Huffman coding",
                source: cite(huffman)
            },
            {
                id: "scratched-disc",
                title: "A scratch across the whole disc",
                situation: "A long scratch wipes out hundreds of bits in a row.",
                lab: { kind: "soon" },
                idea: "Reed–Solomon codes",
                source: cite(reedSolomon)
            },
            {
                id: "static-limit",
                title: "How much static is too much?",
                situation: "Find the most you can send over a crackly line without mistakes.",
                lab: { kind: "soon" },
                idea: "Channel capacity",
                source: doi(
                    "Shannon (1948), A Mathematical Theory of Communication",
                    "https://doi.org/10.1002/j.1538-7305.1948.tb01338.x"
                )
            }
        ]
    },
    {
        id: "cooking",
        field: "Scheduling",
        summary: "Find ways to make time for everything, from cooking dinner to sharing chores.",
        steps: [
            {
                id: "oven",
                title: "Six dishes, one oven?",
                situation: "Dinner is at six, and some dishes must wait for oven space.",
                lab: { kind: "soon", issue: 31 },
                idea: "Critical-path timing"
            },
            {
                id: "clubs",
                title: "Four clubs, shared members",
                situation: "Four clubs need meeting times, and some people belong to two.",
                lab: { kind: "soon", issue: 32 },
                idea: "Graph coloring"
            },
            {
                id: "workers",
                title: "Ten chores, three helpers",
                situation: "Split the chores so everyone is done as early as possible.",
                lab: { kind: "soon" },
                idea: "List scheduling",
                source: doi(
                    "Graham (1966), Bounds for Certain Multiprocessing Anomalies",
                    "https://doi.org/10.1002/j.1538-7305.1966.tb01709.x"
                )
            }
        ]
    },
    {
        id: "rhythm",
        field: "Music theory",
        summary: "Explore how sounds fit together, from clapping to tuning a piano.",
        steps: [
            {
                id: "claps",
                title: "How do you space out claps?",
                situation: "Fit three claps into eight beats so they sound as even as possible.",
                lab: { kind: "live", route: "/labs/clap-patterns" },
                idea: "Euclidean rhythms",
                source: cite(toussaint)
            },
            {
                id: "two-drummers",
                title: "Two drummers, two different beats",
                situation:
                    "Find when two drummers land together if one plays in threes and one in fours.",
                lab: { kind: "soon" },
                idea: "Polyrhythm and least common multiples"
            },
            {
                id: "tuning",
                title: "Tune a piano for every song",
                situation: "Tune twelve notes so a song sounds right starting from any key.",
                lab: { kind: "soon" },
                idea: "Equal temperament"
            }
        ]
    },
    {
        id: "medicine",
        field: "Clinical trials",
        summary: "Find out what a handful of results can tell you about a whole town.",
        steps: [
            {
                id: "treatment",
                title: "Did the new treatment work?",
                situation: "Some people felt better after taking it, and you want to know why.",
                lab: { kind: "live", route: "/labs/treatment-comparison" },
                idea: "Restricted randomization",
                source: cite(fisher)
            },
            {
                id: "poll",
                title: "Who did the poll miss?",
                situation: "Ask 100 people and guess what a whole town thinks.",
                lab: { kind: "soon" },
                idea: "Random sampling",
                source: doi(
                    "Neyman (1934), On the Two Different Aspects of the Representative Method",
                    "https://doi.org/10.2307/2342192"
                )
            },
            {
                id: "samples",
                title: "100 samples, very few tests",
                situation: "Find the few flagged samples without checking each one alone.",
                lab: { kind: "soon", issue: 40 },
                idea: "Group testing"
            }
        ]
    },
    {
        id: "search",
        field: "Graph theory",
        summary:
            "Follow connections to solve problems, from sorting search results to finding a way across town.",
        steps: [
            {
                id: "first-page",
                title: "Which page should show up first?",
                situation: "Lots of pages match your search, and some link to each other.",
                lab: { kind: "soon" },
                idea: "PageRank",
                source: cite(brinPage)
            },
            {
                id: "route",
                title: "The quickest way across town",
                situation: "Find the fastest route when every road takes a different time.",
                lab: { kind: "soon" },
                idea: "Shortest paths",
                source: doi(
                    "Dijkstra (1959), A Note on Two Problems in Connexion with Graphs",
                    "https://doi.org/10.1007/BF01386390"
                )
            },
            {
                id: "schools",
                title: "Who gets which school?",
                situation: "Students rank schools, schools rank students, and seats are limited.",
                lab: { kind: "soon" },
                idea: "Deferred acceptance",
                source: cite(galeShapley)
            },
            {
                id: "bridges",
                title: "Cross every bridge exactly once",
                situation: "Walk a town of seven bridges and cross each one once.",
                lab: { kind: "soon" },
                idea: "Euler paths"
            }
        ]
    }
]

export type TrackProblem =
    | {
          readonly step: string
          readonly kind: "title-too-long" | "names-the-idea" | "live-without-source"
      }
    | { readonly step: string; readonly kind: "duplicate-id" }

export const maxTitleWords = 6

/** Returns why a track can't ship, or nothing. */
export function checkTrack(track: Track): readonly TrackProblem[] {
    const problems: TrackProblem[] = []
    const seen = new Set<string>()
    for (const step of track.steps) {
        if (seen.has(step.id)) problems.push({ step: step.id, kind: "duplicate-id" })
        seen.add(step.id)
        if (step.title.split(/\s+/).length > maxTitleWords) {
            problems.push({ step: step.id, kind: "title-too-long" })
        }
        if (namesIdea(`${track.summary} ${step.title} ${step.situation}`, step.idea)) {
            problems.push({ step: step.id, kind: "names-the-idea" })
        }
        if (step.lab.kind === "live" && !step.source) {
            problems.push({ step: step.id, kind: "live-without-source" })
        }
    }
    return problems
}
