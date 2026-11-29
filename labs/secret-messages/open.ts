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
        caption: "She’s been held prisoner in England for years, and her letters are watched.",
        visual: {
            kind: "title",
            kicker: "England, 1586",
            text: "Mary, Queen of Scots"
        }
    },
    {
        id: "letters",
        durationMs: 2600,
        caption:
            "To reach the men planning to free her, she writes in cipher: every letter is swapped for a sign, using a key only they share. This is that key.",
        visual: {
            kind: "image",
            src: "/images/secret-messages/mary-key.jpg",
            alt: "Mary’s handwritten cipher key, with signs arranged beside the letters they stand for.",
            credit: "The National Archives, SP 53/22 f.1"
        }
    },
    {
        id: "stakes",
        durationMs: 2400,
        caption:
            "If the queen’s spymaster can read those letters, they are proof of treason, and she will be executed.",
        visual: { kind: "title", kicker: "The stakes", text: "Francis Walsingham, spymaster" }
    },
    {
        id: "question",
        durationMs: 2600,
        caption: `Your turn. ${question}`,
        visual: { kind: "glyphs", rows: ["WE INTEND TO BEGIN", "ON THE FIRST OF FEBRUARY"] }
    }
])
