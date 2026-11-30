import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { ParadoxEvidence } from "./arsenal"
import type { ElectionFamilyId } from "./families"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "burlington",
        durationMs: 4400,
        caption:
            "The city elected its mayor with ranked ballots: each voter listed candidates in order, 1st, 2nd, 3rd. The ballots here are reconstructed from its published counts.",
        visual: {
            kind: "title",
            kicker: "Burlington, Vermont · 2009",
            text: "8,980 ranked ballots"
        }
    },
    {
        id: "question",
        durationMs: 4400,
        caption:
            "Different ways of counting those ballots pick different winners. Write your own way, then the computer hunts for an unfair result.",
        visual: {
            kind: "title",
            kicker: "Same ballots",
            text: "Who should win?"
        }
    }
])

export function cruxFor(evidence: ParadoxEvidence): Timeline<StandardVisual> {
    if (evidence.kind === "condorcet-failure") {
        // A phone scene holds five kinds of ballot; the failure screen lists every one.
        const shown = evidence.election.groups.slice(0, 5)
        const more = evidence.election.groups.length - shown.length
        return createTimeline<StandardVisual>("crux", [
            {
                id: "ballots",
                durationMs: 2500,
                caption: `Take this ${evidence.electionName}.`,
                visual: {
                    kind: "compare",
                    left: {
                        label: "Voters",
                        rows: [
                            ...shown.map((g) => g.count.toLocaleString("en-US")),
                            ...(more > 0 ? [`+ ${more} more`] : [])
                        ]
                    },
                    right: {
                        label: "Their ranking",
                        rows: shown.map((g) => g.ranking.join(" > "))
                    }
                }
            },
            {
                id: "beats-all",
                durationMs: 2600,
                caption: `Put ${evidence.condorcetWinner} against any one rival, and more voters prefer ${evidence.condorcetWinner}.`,
                visual: {
                    kind: "title",
                    kicker: "France · 1785",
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
        story: "Count only each voter’s 1st choice. UK general elections have used it, one seat per district, since 1950. Everything below 1st is ignored.",
        theirs: ["1st choice counts", "2nd and 3rd ignored", "Similar candidates split the vote"],
        lesson: "In Burlington’s published counts, Kurt Wright had the most 1st choices: 2,951. But more voters preferred Montroll to Wright, and more preferred Kiss to Wright."
    },
    borda: {
        kicker: "Jean-Charles de Borda · 1770",
        title: "Borda count",
        story: "He suggested points for every place, so a candidate who’s everyone’s 2nd choice still counts for something.",
        theirs: [
            "Points for every place",
            "Rewards being widely liked",
            "A losing candidate can shift the totals"
        ],
        lesson: "On the reconstructed Burlington ballots, Borda’s count picks Andy Montroll. But adding or removing a candidate who can’t win can still change who does."
    },
    irv: {
        kicker: "William R. Ware · 1873",
        title: "Instant-runoff voting",
        story: "Drop whoever has the fewest 1st choices, move those ballots to each voter’s next choice, and recount until someone has a majority. Burlington used it in 2009.",
        theirs: [
            "Drop the fewest 1st choices",
            "Move those ballots on",
            "Can knock out a widely liked candidate early"
        ],
        lesson: "Montroll was knocked out with three candidates left, even though more voters preferred him to Kiss and to Wright."
    },
    condorcet: {
        kicker: "Marquis de Condorcet · 1785",
        title: "Head-to-head voting",
        story: "He argued that a candidate who beats every rival one-on-one should win. He also found the catch: A can beat B, B can beat C, and C can beat A, like rock-paper-scissors. Then nobody beats everyone.",
        theirs: [
            "Compare every pair one-on-one",
            "Whoever beats everyone wins",
            "Sometimes nobody does"
        ],
        lesson: "Kenneth Arrow later proved that no way of counting ranked ballots passes every fairness test. Comparing pairs can leave nobody who beats everyone."
    },
    coombs: {
        kicker: "Clyde H. Coombs · 1964",
        title: "Coombs’s method",
        story: "Drop whoever the most voters rank last, move those ballots up, and recount until someone has a majority of 1st choices.",
        theirs: [
            "Drop the most last places",
            "Move those ballots up",
            "Punishes being strongly disliked"
        ],
        lesson: "Counting last places protects a widely accepted candidate. It still cannot pass every fairness test Arrow listed."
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
                text: "Arrow’s impossibility theorem"
            }
        }
    ])
}
