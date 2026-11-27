import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { CompressionEvidence } from "./arsenal"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "telegraph",
        durationMs: 4200,
        caption:
            "1844. Every dot and dash costs time on the telegraph wire. Why spend the same length on E and R?",
        visual: {
            kind: "title",
            kicker: "Telegraph wire · 1844",
            text: "Short codes for common letters."
        }
    },
    {
        id: "catch",
        durationMs: 4600,
        caption:
            "No pauses between letters. Can you make the message shorter without two different words colliding?",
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
                caption: `Your receiver hears ${evidence.bits} on the wire.`,
                visual: {
                    kind: "title",
                    kicker: "Sardinas–Patterson",
                    text: evidence.bits
                }
            },
            {
                id: "collision",
                durationMs: 2600,
                caption: `Both “${evidence.firstMessage}” and “${evidence.secondMessage}” produce ${evidence.bits}.`,
                visual: {
                    kind: "compare",
                    left: { label: "Reading 1", rows: [evidence.firstMessage, evidence.bits] },
                    right: { label: "Reading 2", rows: [evidence.secondMessage, evidence.bits] }
                }
            },
            {
                id: "verdict",
                durationMs: 2400,
                caption: "Without pauses, no receiver can tell which word you sent.",
                visual: {
                    kind: "title",
                    kicker: "Ambiguous code",
                    text: `${evidence.firstMessage} = ${evidence.secondMessage}`
                }
            }
        ])
    }

    return createTimeline<StandardVisual>("crux", [
        {
            id: "yours",
            durationMs: 2400,
            caption: `Your code decodes cleanly, using ${evidence.yourBits} bits on the real passage.`,
            visual: {
                kind: "title",
                kicker: "David Huffman · 1952",
                text: `${evidence.yourBits} bits`
            }
        },
        {
            id: "gap",
            durationMs: 2600,
            caption: `Huffman’s bottom-up tree encodes the exact same text in ${evidence.optimalBits} bits.`,
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: [`${evidence.yourBits} bits`] },
                right: { label: "Huffman", rows: [`${evidence.optimalBits} bits`] }
            }
        },
        {
            id: "save",
            durationMs: 2400,
            caption: `You can shave off ${evidence.wastedBits} bits without losing unique decodability.`,
            visual: {
                kind: "title",
                kicker: "Room to tighten",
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
            "Merge the two rarest symbols first",
            "Build the tree bottom-up",
            "Proved minimum average bits"
        ],
        lesson: "By building the prefix tree from the bottom up instead of top down, no symbol-by-symbol code can beat its average length."
    },
    "fixed-length": {
        kicker: "Fixed-width code (like ASCII)",
        title: "Fixed-length binary code",
        story: "Give every letter the exact same number of bits (3 bits for 8 letters). Decoding is effortless: chop every 3 bits.",
        theirs: ["3 bits per letter", "Never ambiguous", "Treats rare and common letters equally"],
        lesson: "Simple and fast, which is why ASCII uses fixed-width bytes — until you want smaller files."
    },
    "prefix-free": {
        kicker: "Prefix-free code",
        title: "Instantaneous prefix code",
        story: "No codeword starts with another codeword, so a receiver finishes each letter the moment its last bit arrives — no pauses needed.",
        theirs: [
            "No codeword is a prefix of another",
            "Decodes bit by bit",
            "Variable lengths allowed"
        ],
        lesson: "Every prefix-free code forms the leaves of a binary tree. Placing common letters near the root shrinks the message."
    },
    "frequency-ordered": {
        kicker: "Morse & Vail · 1844",
        title: "Frequency-ordered code",
        story: "Alfred Vail visited a Morristown print shop and counted the metal type in the case. E had the most blocks, so E got one dot.",
        theirs: [
            "Short codes for E, T, A",
            "Longer codes for rare letters",
            "Needs pauses between letters"
        ],
        lesson: "Morse works because human operators leave pauses between letters. Remove the pauses and short codes collide."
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
            caption: "Your code table beside the historical idea.",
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
            visual: { kind: "title", kicker: "The rule", text: info.title }
        }
    ])
}
