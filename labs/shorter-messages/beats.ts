import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { CompressionEvidence } from "./arsenal"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "telegraph",
        durationMs: 4200,
        caption:
            "On a telegraph, every letter is sent as a pattern of short and long pulses, and every pulse takes time. E comes up far more often than R. Should they take just as long?",
        visual: {
            kind: "title",
            kicker: "Telegraph · 1844",
            text: "Every pulse takes time."
        }
    },
    {
        id: "catch",
        durationMs: 4600,
        caption:
            "Write a short pulse as 0 and a long one as 1. Each 0 or 1 is a bit. Give every letter its own bits. The catch: the receiver gets one long run of bits with no gaps, so it has to work out where each letter ends.",
        visual: {
            kind: "glyphs",
            rows: ["01001101", "E T A O I N S R"],
            highlight: ["0", "1"]
        }
    }
])

export function cruxFor(evidence: CompressionEvidence): Timeline<StandardVisual> {
    if (evidence.kind === "ambiguous") {
        return createTimeline<StandardVisual>("crux", [
            {
                id: "signal",
                durationMs: 2400,
                caption: `The receiver gets ${evidence.bits}.`,
                visual: {
                    kind: "title",
                    kicker: "What arrives",
                    text: evidence.bits
                }
            },
            {
                id: "collision",
                durationMs: 2600,
                caption: `“${evidence.firstMessage}” and “${evidence.secondMessage}” both come out as ${evidence.bits}.`,
                visual: {
                    kind: "compare",
                    left: { label: "Reading 1", rows: [evidence.firstMessage, evidence.bits] },
                    right: { label: "Reading 2", rows: [evidence.secondMessage, evidence.bits] }
                }
            },
            {
                id: "verdict",
                durationMs: 2400,
                caption:
                    "With no gaps between letters, the receiver can’t tell which one you sent.",
                visual: {
                    kind: "title",
                    kicker: "Two readings",
                    text: `${evidence.firstMessage} = ${evidence.secondMessage}`
                }
            }
        ])
    }

    return createTimeline<StandardVisual>("crux", [
        {
            id: "yours",
            durationMs: 2400,
            caption: `Every message reads only one way. The test passage takes ${evidence.yourBits} bits.`,
            visual: {
                kind: "title",
                kicker: "Your code",
                text: `${evidence.yourBits} bits`
            }
        },
        {
            id: "gap",
            durationMs: 2600,
            caption: `The shortest code possible sends the same passage in ${evidence.optimalBits} bits.`,
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: [`${evidence.yourBits} bits`] },
                right: { label: "Shortest", rows: [`${evidence.optimalBits} bits`] }
            }
        },
        {
            id: "save",
            durationMs: 2400,
            caption: `You could save ${evidence.wastedBits} more bits and every message would still read only one way.`,
            visual: {
                kind: "title",
                kicker: "Still to save",
                text: `−${evidence.wastedBits} bits`
            }
        }
    ])
}

export type CompressionFamilyId = "huffman" | "fixed-length" | "prefix-free" | "frequency-ordered"

const reveals: Record<
    CompressionFamilyId,
    {
        readonly kicker: string
        readonly title: string
        readonly story: string
        readonly theirs: readonly string[]
        readonly lesson: string
    }
> = {
    huffman: {
        kicker: "David Huffman · 1952",
        title: "Huffman coding",
        story: "In 1952, MIT student David Huffman wrote a term paper to skip his professor’s final exam — and solved a problem his professor couldn’t.",
        theirs: [
            "Join the two rarest letters",
            "Repeat until everything is joined",
            "Proved nothing shorter exists"
        ],
        lesson: "Joining the rarest letters first pushes them deep and leaves common letters with the shortest codes. No letter-by-letter code can send the same text in fewer bits."
    },
    "fixed-length": {
        kicker: "Fixed-width code (like ASCII)",
        title: "Fixed-length binary code",
        story: "Give every letter the same number of bits. 3 bits is enough for 8 letters. The receiver just cuts the message every 3 bits.",
        theirs: ["3 bits per letter", "Always reads one way", "E costs as much as R"],
        lesson: "Simple and fast, so computers store plain text this way. The price: common letters cost as much as rare ones."
    },
    "prefix-free": {
        kicker: "Prefix-free code",
        title: "Prefix-free code",
        story: "No letter’s code is the start of another letter’s code. So the moment a code ends, the receiver knows the letter is done. No gaps needed.",
        theirs: [
            "No code starts another code",
            "Reads one bit at a time",
            "Codes can be different lengths"
        ],
        lesson: "Draw it as a tree: 0 goes left, 1 goes right, and each letter sits at a tip. Put common letters near the top and the message gets shorter."
    },
    "frequency-ordered": {
        kicker: "Morse & Vail · 1844",
        title: "Frequency-ordered code",
        story: "Alfred Vail went to a print shop and counted the metal letters in its type case. E had the most, so E got the shortest code: one dot.",
        theirs: [
            "Short codes for E, T, A",
            "Longer codes for rare letters",
            "Needs a gap after each letter"
        ],
        lesson: "Morse works because operators leave a gap after every letter. Take the gaps away and the short codes run together."
    }
}

export function revealFor(
    familyId: CompressionFamilyId,
    yours: readonly string[]
): Timeline<StandardVisual> {
    const info = reveals[familyId]
    return createTimeline<StandardVisual>("reveal", [
        {
            id: "story",
            durationMs: 4200,
            caption: info.story,
            visual: { kind: "title", kicker: info.kicker, text: info.title }
        },
        {
            id: "compare",
            durationMs: 4600,
            caption: "Your codes next to theirs.",
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: yours.slice(0, 4) },
                right: { label: "Theirs", rows: info.theirs }
            }
        },
        {
            id: "takeaway",
            durationMs: 4400,
            caption: info.lesson,
            visual: { kind: "title", kicker: "The idea", text: info.title }
        }
    ])
}
