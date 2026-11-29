import { countOccurrences, rankCounts } from "../../engine/counting"
import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { Evidence } from "./arsenal"

const ROW_WIDTH = 12

const publications = {
    "1883": "Kerckhoffs, 1883",
    "1922": "Friedman, 1922",
    "1925": "Givierge, 1925"
} as const

function glyphRows(text: string): readonly string[] {
    // A question mark keeps the place of a letter the adversary couldn't read.
    const clean = text.replace(/[^A-Za-z?]/g, "").toUpperCase()
    const first = clean.slice(0, ROW_WIDTH)
    const second = clean.slice(ROW_WIDTH, ROW_WIDTH * 2)
    return second ? [first, second] : [first]
}

function mostCounted(ciphertext: string) {
    // Numbers and marks are counted whole; letters one at a time.
    const symbols = ciphertext.includes(" ") ? ciphertext.split(" ") : [...ciphertext]
    return rankCounts(countOccurrences(symbols))
        .slice(0, 6)
        .map(({ item, count }) => ({ label: item, count }))
}

function kasiskiRows(ciphertext: string, chunk: string | undefined): readonly string[] {
    if (!chunk) return glyphRows(ciphertext)
    const index = ciphertext.indexOf(chunk)
    const start = Math.max(0, index - 4)
    return glyphRows(ciphertext.slice(start, start + ROW_WIDTH * 2))
}

/**
 * Builds an evidence-driven <=8s full-screen crux timeline for any break,
 * confronting the learner with the exact weakness in their own ciphertext.
 */
export function cruxFor(ciphertext: string, evidence: Evidence): Timeline<StandardVisual> {
    switch (evidence.kind) {
        case "letter-counting": {
            const entries = mostCounted(ciphertext)
            const { symbol, count, firstGuess } = evidence.frequency

            return createTimeline<StandardVisual>("crux", [
                {
                    id: "count",
                    durationMs: 2600,
                    caption: `Your most common symbol is ${symbol}, ${count} times.`,
                    visual: { kind: "tally", entries, highlight: symbol }
                },
                {
                    id: "match",
                    durationMs: 2200,
                    caption: `In English, E is most common. Match ${symbol} to ${firstGuess}, and the rest follows.`,
                    visual: {
                        kind: "title",
                        kicker: "Al-Kindi, the 800s",
                        text: `${symbol} → ${firstGuess}`
                    }
                },
                {
                    id: "read",
                    durationMs: 2600,
                    caption: "Your message comes into view.",
                    visual: {
                        kind: "glyphs",
                        rows: glyphRows(evidence.plaintext),
                        highlight: [firstGuess]
                    }
                }
            ])
        }

        case "kasiski": {
            const repeat = evidence.repeats[0]
            const repeatCaption = repeat
                ? `${repeat.chunk} shows up again ${repeat.spacing} letters later.`
                : `Repeated spacings point to a ${evidence.period}-letter key.`

            return createTimeline<StandardVisual>("crux", [
                {
                    id: "repeats",
                    durationMs: 2600,
                    caption: repeatCaption,
                    visual: {
                        kind: "glyphs",
                        rows: kasiskiRows(ciphertext, repeat?.chunk),
                        highlight: repeat ? [...new Set(repeat.chunk)] : undefined
                    }
                },
                {
                    id: "period",
                    durationMs: 2200,
                    caption: `Split the text into ${evidence.period} columns, and each column is a simple shift.`,
                    visual: {
                        kind: "title",
                        kicker: "Kasiski, 1863",
                        text: `Key length: ${evidence.period}`
                    }
                },
                {
                    id: "read",
                    durationMs: 2600,
                    caption: "Every column falls to letter counting.",
                    visual: {
                        kind: "glyphs",
                        rows: glyphRows(evidence.plaintext)
                    }
                }
            ])
        }

        case "transposition":
            return createTimeline<StandardVisual>("crux", [
                {
                    id: "columns",
                    durationMs: 2600,
                    caption: `Read the letters in ${evidence.columns} columns, and the message falls into order.`,
                    visual: {
                        kind: "title",
                        kicker: "Letters out of order",
                        text: `${evidence.columns} columns`
                    }
                },
                {
                    id: "read",
                    durationMs: 2600,
                    caption: "The letters were only out of order.",
                    visual: {
                        kind: "glyphs",
                        rows: glyphRows(evidence.plaintext)
                    }
                }
            ])

        case "decoys":
            return createTimeline<StandardVisual>("crux", [
                {
                    id: "interval",
                    durationMs: 2600,
                    caption: `Every ${evidence.every} letters, one is an extra letter.`,
                    visual: {
                        kind: "title",
                        kicker: "Phelippes, 1586",
                        text: `${evidence.removed} extra letters removed`
                    }
                },
                {
                    id: "strip",
                    durationMs: 2600,
                    caption: `Strip the ${evidence.sampleDecoys} and the real message appears.`,
                    visual: {
                        kind: "glyphs",
                        rows: glyphRows(evidence.plaintext),
                        highlight: [...new Set(evidence.sampleDecoys)]
                    }
                },
                {
                    id: "read",
                    durationMs: 2200,
                    caption: "The extra letters did not belong to the message.",
                    visual: {
                        kind: "glyphs",
                        rows: glyphRows(evidence.plaintext)
                    }
                }
            ])

        case "captured-instructions":
            return createTimeline<StandardVisual>("crux", [
                {
                    id: "captured",
                    durationMs: 2600,
                    caption: "This time I have the instructions you gave your friend.",
                    visual: {
                        kind: "title",
                        kicker: publications[evidence.era],
                        text: "Your instructions"
                    }
                },
                {
                    id: "tried",
                    durationMs: 2600,
                    caption: evidence.used.join(" "),
                    visual: {
                        kind: "title",
                        kicker: "Versions tried",
                        text: String(evidence.tried)
                    }
                },
                {
                    id: "read",
                    durationMs: 2600,
                    caption: "That gives me your message.",
                    visual: {
                        kind: "glyphs",
                        rows: glyphRows(evidence.plaintext)
                    }
                }
            ])

        case "autokey":
            return createTimeline<StandardVisual>("crux", [
                {
                    id: "primer",
                    durationMs: 2400,
                    caption: `After ${evidence.primer.length} letters, your message becomes its own key.`,
                    visual: {
                        kind: "title",
                        kicker: "Givierge, 1925",
                        text: `Your starting word: ${evidence.primer}`
                    }
                },
                {
                    id: "chain",
                    durationMs: 2500,
                    caption: `Guess ${evidence.primer}, and each recovered letter unlocks a later one.`,
                    visual: {
                        kind: "glyphs",
                        rows: [evidence.primer, evidence.plaintext.slice(0, ROW_WIDTH)],
                        highlight: [...new Set(evidence.primer)]
                    }
                },
                {
                    id: "read",
                    durationMs: 2500,
                    caption: "The whole message unrolls from the start.",
                    visual: {
                        kind: "glyphs",
                        rows: glyphRows(evidence.plaintext)
                    }
                }
            ])
    }
}
