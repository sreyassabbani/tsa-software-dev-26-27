/**
 * The opening beat: the problem and its stakes, with no solution. It ends on
 * the question the learner answers by inventing.
 */
import { createTimeline, type StandardVisual } from "../../engine/timeline"

/**
 * Where each line comes from. verify: both pages block automated fetches, so a
 * person still has to confirm every line against them in a browser (TODO.md).
 */
export const openSources = [
    "https://www.nationalarchives.gov.uk/education/teaching-resources/elizabeth-i-monarchy-part-two/",
    "https://doi.org/10.1080/01611194.2022.2160677"
] as const

export const question = "Make a cipher nobody can read."

export const open = createTimeline<StandardVisual>("open", [
    {
        id: "year",
        durationMs: 2200,
        caption: "1586. Mary, Queen of Scots, is a prisoner in England.",
        visual: {
            kind: "title",
            kicker: "England, 1586",
            text: "Mary, Queen of Scots, is a prisoner."
        }
    },
    {
        id: "letters",
        durationMs: 2600,
        caption: "She writes in cipher to the men planning to free her.",
        visual: { kind: "title", kicker: "Her letters", text: "She writes to them in cipher." }
    },
    {
        id: "stakes",
        durationMs: 2400,
        caption: "If her enemies can read those letters, she dies.",
        visual: { kind: "title", kicker: "The stakes", text: "If anyone reads them, she dies." }
    },
    {
        id: "question",
        durationMs: 2600,
        caption: question,
        visual: { kind: "title", kicker: "Your turn", text: question }
    }
])
