import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { ParadoxEvidence } from "./arsenal"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "burlington",
        durationMs: 4400,
        caption:
            "March 3, 2009. Burlington, Vermont counts 8,980 ranked ballots for mayor — and three reasonable rules pick three different winners.",
        visual: {
            kind: "title",
            kicker: "Burlington, VT · 2009",
            text: "8,980 ballots. 3 winners."
        }
    },
    {
        id: "question",
        durationMs: 4400,
        caption:
            "Design a rule that picks one fair winner from ranked ballots — and see if the adversary can break it.",
        visual: {
            kind: "tally",
            entries: [
                { label: "Wright (1st)", count: 2951 },
                { label: "Kiss (IRV)", count: 4313 },
                { label: "Montroll (1v1)", count: 4597 }
            ],
            highlight: "Montroll (1v1)"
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
                caption: `Look at this ${evidence.electionName}.`,
                visual: {
                    kind: "glyphs",
                    rows: ballotRows.slice(0, 3)
                }
            },
            {
                id: "beats-all",
                durationMs: 2600,
                caption: `${evidence.condorcetWinner} beats every opponent one-on-one.`,
                visual: {
                    kind: "title",
                    kicker: "Condorcet · 1785",
                    text: `${evidence.condorcetWinner} beats all`
                }
            },
            {
                id: "picks-other",
                durationMs: 2600,
                caption: `Yet your rule declares ${evidence.ruleWinner} the winner.`,
                visual: {
                    kind: "compare",
                    left: { label: "Head-to-head", rows: [evidence.condorcetWinner] },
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
            caption: `Now remove ${evidence.droppedLoser} — a candidate who lost anyway.`,
            visual: {
                kind: "title",
                kicker: "Spoiler test",
                text: `Drop ${evidence.droppedLoser}`
            }
        },
        {
            id: "flip",
            durationMs: 2600,
            caption: `Suddenly your rule flips to ${evidence.newWinner}. Arrow proved in 1951 that no ranked rule escapes every paradox.`,
            visual: {
                kind: "compare",
                left: { label: "With loser", rows: [evidence.originalWinner] },
                right: { label: "Without loser", rows: [evidence.newWinner] }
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
        story: "Count only each voter’s first choice. Fast and familiar — and it ignores every ranking below #1.",
        theirs: ["1 point for #1", "0 points for #2 and #3", "Vulnerable to vote-splitting"],
        lesson: "In Burlington 2009, Kurt Wright led Round 1 with 2,951 votes, yet a majority preferred both Montroll and Kiss over him."
    },
    borda: {
        kicker: "Jean-Charles de Borda · 1770",
        title: "Borda count",
        story: "In 1770, French naval officer Jean-Charles de Borda proposed giving points for every rank so broad compromise candidates aren’t ignored.",
        theirs: ["Points for every rank", "Rewards broad consensus", "Sensitive to added spoilers"],
        lesson: "Borda picked Andy Montroll in Burlington, but a losing candidate can still tilt point totals and flip the winner."
    },
    irv: {
        kicker: "Instant-runoff voting (RCV)",
        title: "Instant-runoff voting",
        story: "Drop last place and recount until someone holds a majority. Used in Maine, Alaska, Australia, and Burlington in 2009.",
        theirs: [
            "Drop fewest 1st choices",
            "Transfer their ballots",
            "Can squeeze out a beats-all center"
        ],
        lesson: "In Burlington 2009, Montroll was eliminated in Round 2 even though he beat both Kiss and Wright head-to-head."
    },
    condorcet: {
        kicker: "Marquis de Condorcet · 1785",
        title: "Condorcet / Copeland",
        story: "In 1785, Condorcet argued that anyone who beats every rival head-to-head should win — and discovered that rock-paper-scissors cycles make that impossible in every election.",
        theirs: [
            "Compare every pair 1-on-1",
            "Beats-all candidate always wins",
            "Cycles break spoiler immunity"
        ],
        lesson: "Condorcet beats 1785, then runs into Arrow’s 1951 impossibility theorem: no ranked rule satisfies every fairness rule at once."
    },
    approval: {
        kicker: "Top-k Approval",
        title: "Approval voting",
        story: "Count every candidate a voter approves of (here, their top choices), rather than forcing a single pick.",
        theirs: [
            "1 vote per approved choice",
            "Reduces spoiler splits",
            "Depends on where voters draw the cutoff"
        ],
        lesson: "Approval escapes Arrow’s ranked-ballot theorem by changing the ballot itself, trading away strict preference ordering."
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
            caption: "Your rule beside the historical method.",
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
                text: "Every rule has a tradeoff."
            }
        }
    ])
}
