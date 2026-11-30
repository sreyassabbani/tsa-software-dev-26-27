/**
 * The ranking-web lab's scenes: the problem (which page belongs on top), the break,
 * and the reveal. They are data, so the break names the page that actually won
 * against this learner's rule.
 */
import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { RankEvidence } from "./arsenal"
import { brinPage } from "./history"

export type RankFamilyId = "weighted-jump" | "weighted-trapped" | "in-degree"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "problem",
        durationMs: 4500,
        caption: "Six web pages link to one another. Someone searches for Library guides.",
        visual: { kind: "title", kicker: "Billions of links", text: "Which page belongs on top?" }
    },
    {
        id: "stakes",
        durationMs: 4800,
        caption: "Any site owner can make ten pages that all link to their own page.",
        visual: {
            kind: "title",
            kicker: "Link spam",
            text: "How do you count links without falling for fakes?"
        }
    }
])

export function cruxFor(evidence: RankEvidence): Timeline<StandardVisual> {
    if (evidence.kind === "spam-ring") {
        // Counted from the attack's own web, so the caption can't drift from the graph.
        const fakes = evidence.graph.spamPages.filter((page) => page !== evidence.winner).length
        return createTimeline<StandardVisual>("crux", [
            {
                id: "ring",
                durationMs: 4000,
                caption: `${fakes} fake pages all pointed at ${evidence.winner}.`,
                visual: {
                    kind: "title",
                    kicker: "Fake links",
                    text: `${evidence.winner} → #1`
                }
            },
            {
                id: "trusted",
                durationMs: 3800,
                caption: `No trusted page linked to ${evidence.winner}, yet counting raw links put it first.`,
                visual: { kind: "title", kicker: "Outranked Library", text: "Raw count fooled" }
            }
        ])
    }
    return createTimeline<StandardVisual>("crux", [
        {
            id: "loop",
            durationMs: 4000,
            caption: `${evidence.winner} and its partner only link back and forth to each other.`,
            visual: { kind: "title", kicker: "Score stuck", text: `${evidence.winner} → #1` }
        },
        {
            id: "starved",
            durationMs: 3800,
            caption: "Without random jumps, score flows into the loop and never leaves.",
            visual: { kind: "title", kicker: "Dead-end trap", text: "Other pages starved" }
        }
    ])
}

// Keyed by every family id, so the type checker refuses a family without a scene
// and no rule can reach the reveal with nothing to show.
const reveals: Record<
    RankFamilyId,
    {
        readonly kicker: string
        readonly title: string
        readonly story: string
        readonly theirs: readonly string[]
    }
> = {
    "weighted-jump": {
        kicker: `${brinPage.by} · ${brinPage.year}`,
        title: "PageRank",
        story: "In 1998 Sergey Brin and Lawrence Page treated each link as a weighted vote from a reader who follows links most of the time and occasionally jumps to a random page, stopping spam rings and closed loops alike.",
        theirs: [
            "Important pages pass stronger votes",
            "Split each page’s score across its links",
            "Random jump escapes closed loops"
        ]
    },
    "weighted-trapped": {
        kicker: `${brinPage.by} · ${brinPage.year}`,
        title: "Pure link-flow rank (without damping)",
        story: "Splitting each page’s score stops plain link-counting spam, yet without a small random-jump probability a closed two-page loop drains the whole graph’s score.",
        theirs: ["Splits score across outgoing links", "Needs a random jump to escape traps"]
    },
    "in-degree": {
        kicker: "Raw link counting",
        title: "In-degree count",
        story: "Early search engines counted raw incoming links, which made it trivial to boost any page with a ring of fake pages.",
        theirs: ["Every link counts 1", "A spam ring wins easily"]
    }
}

export function revealFor(
    familyId: RankFamilyId,
    yours: readonly string[]
): Timeline<StandardVisual> {
    const item = reveals[familyId]
    return createTimeline<StandardVisual>("reveal", [
        {
            id: "who",
            durationMs: 4200,
            caption: item.kicker,
            visual: { kind: "title", kicker: "You just invented", text: item.title }
        },
        {
            id: "story",
            durationMs: 6500,
            caption: item.story,
            visual: { kind: "title", kicker: brinPage.when, text: "Search Ranking" }
        },
        {
            id: "compare",
            durationMs: 5500,
            caption: "Compare your ranking rule with Page & Brin (1998).",
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: yours.length > 0 ? yours : ["Your ranking rule"] },
                right: { label: "Theirs", rows: item.theirs }
            }
        }
    ])
}

export const followUpCase = {
    title: "Club guidebooks",
    prompt: "Four new club pages link heavily back and forth only to each other, while the official Handbook gets one link each from Student Council and Library. Which rule stops the four new pages from beating the Handbook?",
    choices: [
        {
            id: "weighted",
            label: "Give more weight to links from pages that trusted pages already link to",
            correct: true,
            feedback:
                "Right—if empty pages have low weight, linking to each other adds almost nothing."
        },
        {
            id: "raw",
            label: "Count total links regardless of which page sent them",
            correct: false,
            feedback: "Counting every link equally lets any new cluster outvote the Handbook."
        }
    ]
} as const
