import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { ParadoxEvidence } from "./arsenal"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "burlington",
        durationMs: 4400,
        caption:
            "In 2009, Burlington, Vermont elected its mayor with ranked ballots: each voter listed candidates 1st, 2nd, 3rd. 8,980 people voted. Count those same ballots three different ways and you get three different winners.",
        visual: {
            kind: "title",
            kicker: "Burlington, Vermont · 2009",
            text: "One election, three possible mayors."
        }
    },
    {
        id: "question",
        durationMs: 4400,
        caption:
            "Wright had the most 1st choices. Kiss won the actual count. Montroll beat each of them one-on-one. You’ll pick a way to count, then the computer hunts for an election where your way gives an unfair result.",
        visual: {
            kind: "tally",
            entries: [
                { label: "Wright: most 1st choices", count: 2951 },
                { label: "Kiss: won the count", count: 4313 },
                { label: "Montroll: beat Wright", count: 4597 }
            ],
            highlight: "Montroll: beat Wright"
        }
    }
])

export function cruxFor(evidence: ParadoxEvidence): Timeline<StandardVisual> {
    if (evidence.kind === "condorcet-failure") {
        const ballotRows = evidence.election.groups.map(
            (g) => `${g.count}× ${g.ranking.join(" > ")}`
        )
        return createTimeline<StandardVisual>("crux", [
            {
                id: "ballots",
                durationMs: 2500,
                caption: `Take this ${evidence.electionName}.`,
                visual: {
                    kind: "glyphs",
                    rows: ballotRows.slice(0, 3)
                }
            },
            {
                id: "beats-all",
                durationMs: 2600,
                caption: `Put ${evidence.condorcetWinner} against any one rival, and more voters prefer ${evidence.condorcetWinner}.`,
                visual: {
                    kind: "title",
                    kicker: "Condorcet · 1785",
                    text: `${evidence.condorcetWinner} beats everyone`
                }
            },
            {
                id: "picks-other",
                durationMs: 2600,
                caption: `Your rule picks ${evidence.ruleWinner} anyway.`,
                visual: {
                    kind: "compare",
                    left: { label: "Beats everyone", rows: [evidence.condorcetWinner] },
                    right: { label: "Your rule", rows: [evidence.ruleWinner] }
                }
            }
        ])
    }

    return createTimeline<StandardVisual>("crux", [
        {
            id: "orig",
            durationMs: 2500,
            caption: `In this ${evidence.electionName}, your rule picks ${evidence.originalWinner}.`,
            visual: {
                kind: "title",
                kicker: "Kenneth Arrow · 1951",
                text: `Winner: ${evidence.originalWinner}`
            }
        },
        {
            id: "drop",
            durationMs: 2600,
            caption: `Now take ${evidence.droppedLoser} off the ballot. ${evidence.droppedLoser} was losing anyway.`,
            visual: {
                kind: "title",
                kicker: "Remove a loser",
                text: `Without ${evidence.droppedLoser}`
            }
        },
        {
            id: "flip",
            durationMs: 2600,
            caption: `Now your rule picks ${evidence.newWinner}. Someone who couldn’t win still decided who did.`,
            visual: {
                kind: "compare",
                left: { label: `With ${evidence.droppedLoser}`, rows: [evidence.originalWinner] },
                right: { label: `Without ${evidence.droppedLoser}`, rows: [evidence.newWinner] }
            }
        }
    ])
}

export type ElectionFamilyId = "plurality" | "borda" | "irv" | "condorcet" | "approval"

const reveals: Record<
    ElectionFamilyId,
    {
        readonly kicker: string
        readonly title: string
        readonly story: string
        readonly theirs: readonly string[]
        readonly lesson: string
    }
> = {
    plurality: {
        kicker: "First-past-the-post",
        title: "Plurality voting",
        story: "Count only each voter’s 1st choice. Most US elections work this way. Everything below 1st is ignored.",
        theirs: ["1st choice counts", "2nd and 3rd ignored", "Similar candidates split the vote"],
        lesson: "In Burlington, Kurt Wright had the most 1st choices: 2,951. But more voters preferred Montroll to Wright, and more preferred Kiss to Wright."
    },
    borda: {
        kicker: "Jean-Charles de Borda · 1770",
        title: "Borda count",
        story: "In 1770, French naval officer Jean-Charles de Borda suggested points for every place, so a candidate who’s everyone’s 2nd choice still counts for something.",
        theirs: [
            "Points for every place",
            "Rewards being widely liked",
            "A losing candidate can shift the totals"
        ],
        lesson: "Borda’s count picks Andy Montroll in Burlington. But adding or removing a candidate who can’t win can still change who does."
    },
    irv: {
        kicker: "Instant-runoff voting (RCV)",
        title: "Instant-runoff voting",
        story: "Drop whoever has the fewest 1st choices, move those ballots to each voter’s next choice, and recount until someone has a majority. Burlington used it in 2009. Maine, Alaska and Australia use it too.",
        theirs: [
            "Drop the fewest 1st choices",
            "Move those ballots on",
            "Can knock out a widely liked candidate early"
        ],
        lesson: "Montroll was knocked out in round 2, even though more voters preferred him to Kiss and to Wright."
    },
    condorcet: {
        kicker: "Marquis de Condorcet · 1785",
        title: "Head-to-head voting",
        story: "In 1785, the Marquis de Condorcet argued that a candidate who beats every rival one-on-one should win. He also found the catch: A can beat B, B can beat C, and C can beat A, like rock-paper-scissors. Then nobody beats everyone.",
        theirs: [
            "Compare every pair one-on-one",
            "Whoever beats everyone wins",
            "Sometimes nobody does"
        ],
        lesson: "In 1951 Kenneth Arrow proved that no way of counting ranked ballots meets every fairness test at once. Each one gives something up."
    },
    approval: {
        kicker: "Brams & Fishburn · 1978",
        title: "Approval voting",
        story: "Each voter backs every candidate they’d be happy with. Here that means their top two. Whoever is backed most wins.",
        theirs: [
            "A vote for each candidate you back",
            "Fewer split votes",
            "Depends on where voters stop"
        ],
        lesson: "Approval gets around Arrow’s proof by changing the ballot. Voters don’t rank, so it can’t tell a favorite from a second choice."
    }
}

export function revealFor(
    familyId: ElectionFamilyId,
    yours: readonly string[]
): Timeline<StandardVisual> {
    const info = reveals[familyId]
    return createTimeline<StandardVisual>("reveal", [
        {
            id: "story",
            durationMs: 4400,
            caption: info.story,
            visual: { kind: "title", kicker: info.kicker, text: info.title }
        },
        {
            id: "compare",
            durationMs: 4600,
            caption: "Your rule next to theirs.",
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: yours },
                right: { label: "Theirs", rows: info.theirs }
            }
        },
        {
            id: "arrow",
            durationMs: 4800,
            caption: info.lesson,
            visual: {
                kind: "title",
                kicker: "Kenneth Arrow · 1951",
                text: "Every way of counting gives something up."
            }
        }
    ])
}
