/**
 * The opening beat: the problem and its stakes, with no solution. It ends on
 * the question the learner answers by inventing.
 */
import { createTimeline, type StandardVisual } from "../../engine/timeline"

export type OpenCitation = {
    readonly source: string
    readonly section: string
    readonly note: string
}

/** Primary sources for the 1586 Mary, Queen of Scots opening captions. */
export const openSources = [
    "https://www.nationalarchives.gov.uk/education/teaching-resources/elizabeth-i-monarchy-part-two/",
    "https://doi.org/10.1080/01611194.2022.2160677"
] as const

export const openCitations: Readonly<Record<"year" | "letters" | "stakes", OpenCitation>> = {
    year: {
        source: openSources[0],
        section: "Source 6 (SP 53/22, f.1); Lasry et al., Cryptologia 47(2), pp. 101-202 (2023)",
        note: "Mary, Queen of Scots was held in English captivity (at Chartley Hall by 1586)."
    },
    letters: {
        source: openSources[0],
        section: "Source 6: 'Ciphers used by Mary, Queen of Scots, 1586' (SP 53/22, f.1)",
        note: "Seized Babington Plot papers document her ciphered rescue correspondence."
    },
    stakes: {
        source: openSources[0],
        section: "Source 6 (SP 53/22, f.1; SP 53/18 Babington Plot)",
        note: "Walsingham and Thomas Phelippes decoded the letters as treason evidence for her 1587 execution."
    }
}

export const question = "Make a cipher only your ally can read."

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
        caption:
            "She writes to the men planning to free her in cipher: every letter is swapped by a rule only they know.",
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
