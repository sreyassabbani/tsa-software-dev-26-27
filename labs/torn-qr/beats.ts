import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { FlipEvidence } from "./arsenal"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "relay",
        durationMs: 4200,
        caption:
            "1947. Bell Labs. Every weekend, one flipped relay bit halts Richard Hamming’s computer.",
        visual: {
            kind: "title",
            kicker: "Bell Labs · 1947",
            text: "One bad bit stops the machine."
        }
    },
    {
        id: "question",
        durationMs: 4500,
        caption:
            "The same thing happens when you scribble over a QR code. How can 4 bits survive a flip?",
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
            ? "Your decoder spots the damage, but two messages are tied. It cannot tell which bit flipped."
            : `Your decoder fixes the wrong bit and reads ${evidence.decodedAs} instead of ${evidence.input}.`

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
            caption: `Noise flips bit ${spots}: ${evidence.sent} becomes ${evidence.corrupted}.`,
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
                kicker: evidence.kind === "single-flip" ? "1-bit flip" : "2-bit burst",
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
        story: "Frustrated by weekend crashes on the Bell Labs Model V, Hamming asked: if the machine can detect an error, why can’t it locate it?",
        theirs: ["4 data bits", "+ 3 overlapping parity bits", "7 bits total (1.75×)"],
        lesson: "Three overlapping check bits give every single bit a unique signature — the tightest possible 1-error-correcting code for 4 bits."
    },
    "grid-parity": {
        kicker: "2D Parity · 1950",
        title: "Row-and-column parity",
        story: "Lay the bits in a grid and check every row and column. When one bit flips, the broken row and broken column point straight at it.",
        theirs: ["2×2 data grid", "+ 2 row + 2 column checks", "8 bits total (2.00×)"],
        lesson: "Easy to do by hand (it’s the classic card-flip magic trick), though it spends one more bit than Hamming(7,4)."
    },
    "repetition-3": {
        kicker: "Triple Modular Redundancy",
        title: "3× Repetition code",
        story: "Send every bit three times and take a majority vote. One flip always loses 2 to 1.",
        theirs: ["Every bit repeated 3×", "Majority vote decodes", "12 bits total (3.00×)"],
        lesson: "It fixes any single flip, but triples your message size. Hamming(7,4) fixes single flips with almost half the bits."
    },
    "repetition-5": {
        kicker: "5× Repetition",
        title: "5× Repetition code",
        story: "Sending every bit five times survives even two simultaneous flips, because 3 beats 2.",
        theirs: ["Every bit repeated 5×", "Survives 2-bit bursts", "20 bits total (5.00×)"],
        lesson: "It beats two-bit noise, at 5× the bandwidth. To survive bursts cheaply, Reed and Solomon moved from bits to whole bytes in 1960."
    },
    "single-parity": {
        kicker: "Single Parity Check",
        title: "Overall parity bit",
        story: "One extra bit makes the total number of 1s even. Early computers used it to catch bad tape reads and halt.",
        theirs: ["4 data bits", "+ 1 overall check bit", "5 bits total (1.25×)"],
        lesson: "It catches any single flip, but can’t say which bit flipped — which is why Hamming’s computer kept halting on weekends."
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
            caption: "Your scheme beside the historical version.",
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
            visual: { kind: "title", kicker: "Why it matters", text: info.theirs[2] ?? info.title }
        }
    ])
}
