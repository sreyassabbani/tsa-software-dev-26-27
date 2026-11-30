import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { MatchEvidence } from "./arsenal"
import { galeShapley, nobel2012, nycMatch } from "./history"

export type MatchFamilyId =
    | "student-deferred"
    | "school-deferred"
    | "immediate-first"
    | "serial-order"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "problem",
        durationMs: 4500,
        caption: "Four students, four schools, one seat each. Everyone sends their ranked choices.",
        visual: { kind: "title", kicker: "High school seats", text: "Who gets which school?" }
    },
    {
        id: "stakes",
        durationMs: 5000,
        caption: "Assign seats poorly and a student and school end up wishing they could trade.",
        visual: {
            kind: "title",
            kicker: "The problem",
            text: "Can you place everyone so nobody would rather switch?"
        }
    }
])

export function cruxFor(evidence: MatchEvidence): Timeline<StandardVisual> {
    if (evidence.kind === "blocking-pair") {
        const { pair } = evidence
        return createTimeline<StandardVisual>("crux", [
            {
                id: "pair",
                durationMs: 4000,
                caption: `${pair.student} was placed at ${pair.studentHas}, and ${pair.school} took ${pair.schoolHas}.`,
                visual: {
                    kind: "title",
                    kicker: "Found a pair",
                    text: `${pair.student} + ${pair.school}`
                }
            },
            {
                id: "switch",
                durationMs: 3800,
                caption: `${pair.student} ranked ${pair.school} higher, and ${pair.school} ranked ${pair.student} higher too.`,
                visual: {
                    kind: "title",
                    kicker: "Both would switch",
                    text: "An unstable match"
                }
            }
        ])
    }
    return createTimeline<StandardVisual>("crux", [
        {
            id: "lie",
            durationMs: 3800,
            caption: `${evidence.student} honestly got ${evidence.honestSchool}.`,
            visual: {
                kind: "title",
                kicker: "Honest list",
                text: `${evidence.student} → ${evidence.honestSchool}`
            }
        },
        {
            id: "reward",
            durationMs: 4000,
            caption: `By ranking ${evidence.liedList[0]} first instead, ${evidence.student} jumped to ${evidence.liedSchool}.`,
            visual: {
                kind: "title",
                kicker: "Gaming the order",
                text: `${evidence.student} → ${evidence.liedSchool}`
            }
        }
    ])
}

const reveals: Record<
    MatchFamilyId,
    {
        readonly kicker: string
        readonly title: string
        readonly story: string
        readonly theirs: readonly string[]
    }
> = {
    "student-deferred": {
        kicker: `${galeShapley.by} · ${galeShapley.year}`,
        title: "Gale–Shapley deferred acceptance",
        story: "In 1962 David Gale and Lloyd Shapley proved that when applicants propose and schools hold their best offers until the end, a stable match always exists—and in 2003 New York City adopted it so students no longer gained by hiding their true first choice.",
        theirs: [
            "Students apply top choice down",
            "Schools hold best offers tentatively",
            "No blocking pairs; honest ranking pays"
        ]
    },
    "school-deferred": {
        kicker: `${galeShapley.by} · ${galeShapley.year}`,
        title: "School-proposing deferred acceptance",
        story: "Schools proposing and students holding best offers also avoids blocking pairs—every match is stable—but as Roth and colleagues showed, it favors schools and can reward a student who manipulates their list.",
        theirs: [
            "Schools offer top choice down",
            "Students hold best offer tentatively",
            "Stable, but favors schools"
        ]
    },
    "immediate-first": {
        kicker: "Immediate-acceptance match",
        title: "Boston (first-choice-first) mechanism",
        story: "Locking seats in round one sounds simple, but it punishes students who list a popular dream school first and miss out on their second choice when it fills up.",
        theirs: [
            "Lock round-1 matches at once",
            "Filled seats never reopen",
            "Creates blocking pairs and strategic guessing"
        ]
    },
    "serial-order": {
        kicker: "Single-list assignment",
        title: "Serial dictatorship",
        story: "Going down one fixed student list avoids strategic lying—you only hurt yourself by lying—but ignores which students schools actually want, creating pairs who would rather switch.",
        theirs: [
            "One student picks at a time",
            "Honest ranking, but ignores school rankings",
            "Schools and later students can want to trade"
        ]
    }
}

export function revealFor(
    familyId: MatchFamilyId,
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
            visual: { kind: "title", kicker: nobel2012.when, text: `${nycMatch.year} NYC Match` }
        },
        {
            id: "compare",
            durationMs: 6000,
            caption: "Compare your rule with the historical match.",
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: yours.length > 0 ? yours : ["Your matching rule"] },
                right: { label: "Theirs", rows: item.theirs }
            }
        }
    ])
}

/** Unlabeled follow-on case checking whether the learner spots a blocking pair in a new setting. */
export const followUpCase = {
    title: "Summer workshop tables",
    prompt: "Three campers and three workshop tables each ranked each other. Table 1 took Sam, even though Table 1 ranked Maya higher and Maya ranked Table 1 first (Maya got Table 2). Before anyone starts:",
    choices: [
        {
            id: "switch",
            label: "Maya and Table 1 can both trade up from this assignment",
            correct: true,
            feedback: "Right—Maya prefers Table 1 over Table 2, and Table 1 prefers Maya over Sam."
        },
        {
            id: "locked",
            label: "Nobody can improve because everyone got a table",
            correct: false,
            feedback:
                "Everyone has a seat, yet Maya and Table 1 would both rather switch to each other."
        }
    ]
} as const
