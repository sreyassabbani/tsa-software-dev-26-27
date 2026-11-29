import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { FlipEvidence } from "./arsenal"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "relay",
        durationMs: 4200,
        caption:
            "Richard Hamming’s computer stores everything as 1s and 0s. When one of them flips by mistake, it can tell something is wrong but not what, so it stops.",
        visual: {
            kind: "title",
            kicker: "Bell Labs · 1947",
            text: "Hamming’s computer keeps quitting."
        }
    },
    {
        id: "question",
        durationMs: 4500,
        caption:
            "A QR code is the same: black squares are 1s, white squares are 0s, and a smudge can flip one. Each 1 or 0 is called a bit. Can four of them arrive right even after one flips?",
        visual: {
            kind: "glyphs",
            rows: ["1011", "1111"],
            highlight: ["1"]
        }
    }
])

export function cruxFor(evidence: FlipEvidence): Timeline<StandardVisual> {
    const spots = evidence.flippedIndices.map((i) => `#${i + 1}`).join(" and ")
    const outcomeLine =
        evidence.result === "ambiguous"
            ? "The receiver can tell a bit changed, but two messages are equally close. It can’t tell which one you sent."
            : `The receiver “fixes” the wrong bit and reads ${evidence.decodedAs} instead of ${evidence.input}.`

    return createTimeline<StandardVisual>("crux", [
        {
            id: "sent",
            durationMs: 2200,
            caption: `You sent ${evidence.input} as ${evidence.sent}.`,
            visual: {
                kind: "glyphs",
                rows: [evidence.sent]
            }
        },
        {
            id: "flip",
            durationMs: 2600,
            caption: `A smudge flips bit ${spots}: ${evidence.sent} arrives as ${evidence.corrupted}.`,
            visual: {
                kind: "compare",
                left: { label: "Sent", rows: [evidence.sent] },
                right: { label: "Received", rows: [evidence.corrupted] }
            }
        },
        {
            id: "miss",
            durationMs: 2800,
            caption: outcomeLine,
            visual: {
                kind: "title",
                kicker: evidence.kind === "single-flip" ? "One bit flipped" : "Two bits flipped",
                text:
                    evidence.result === "ambiguous"
                        ? `${evidence.input} → ?`
                        : `${evidence.input} → ${evidence.decodedAs}`
            }
        }
    ])
}

export type QrFamilyId =
    | "hamming-7-4"
    | "grid-parity"
    | "repetition-3"
    | "repetition-5"
    | "single-parity"

const reveals: Record<
    QrFamilyId,
    {
        readonly kicker: string
        readonly title: string
        readonly story: string
        readonly theirs: readonly string[]
        readonly lesson: string
    }
> = {
    "hamming-7-4": {
        kicker: "Richard Hamming · 1950",
        title: "Hamming(7,4)",
        story: "Tired of losing weekend jobs, Hamming asked: if the machine can tell a bit is wrong, why can’t it tell which one?",
        theirs: [
            "4 message bits",
            "+ 3 check bits, each over a different mix",
            "7 bits total (1.75× longer)"
        ],
        lesson: "Each check bit covers a different mix of message bits, so the checks that fail point at exactly one bit to flip back. No code can fix one flip in 4 bits using fewer than 7."
    },
    "grid-parity": {
        kicker: "2D Parity · 1950",
        title: "Row-and-column parity",
        story: "Lay the bits in a square and check every row and column. When one bit flips, its row and its column both fail, and they cross at that bit.",
        theirs: [
            "4 message bits in a 2×2 square",
            "+ 2 row checks and 2 column checks",
            "8 bits total (2× longer)"
        ],
        lesson: "Easy to do by hand. It’s the card-flip magic trick. It costs one more bit than Hamming’s 7."
    },
    "repetition-3": {
        kicker: "Triple Modular Redundancy",
        title: "3× Repetition code",
        story: "Send every bit three times and go with the majority. One flipped copy is outvoted 2 to 1.",
        theirs: ["Every bit sent 3 times", "Majority wins", "12 bits total (3× longer)"],
        lesson: "It fixes any single flip, but the message gets three times longer. Hamming does the same job with 7 bits instead of 12."
    },
    "repetition-5": {
        kicker: "5× Repetition",
        title: "5× Repetition code",
        story: "Send every bit five times. Even if two copies flip, the other three outvote them.",
        theirs: ["Every bit sent 5 times", "Survives two flips", "20 bits total (5× longer)"],
        lesson: "It survives two flips, but the message is five times longer. In 1960 Reed and Solomon found a far cheaper way, and QR codes use it today."
    },
    "single-parity": {
        kicker: "Single Parity Check",
        title: "Overall parity bit",
        story: "Add one bit so the number of 1s is always even. If it arrives odd, something flipped.",
        theirs: ["4 message bits", "+ 1 check bit", "5 bits total (1.25× longer)"],
        lesson: "It notices any single flip but can’t say which bit it was. That’s why Hamming’s computer could only stop."
    }
}

export function revealFor(
    familyId: QrFamilyId,
    yours: readonly string[]
): Timeline<StandardVisual> {
    const info = reveals[familyId]
    return createTimeline<StandardVisual>("reveal", [
        {
            id: "intro",
            durationMs: 4200,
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
            id: "takeaway",
            durationMs: 4600,
            caption: info.lesson,
            visual: { kind: "title", kicker: "The cost", text: info.theirs[2] ?? info.title }
        }
    ])
}
