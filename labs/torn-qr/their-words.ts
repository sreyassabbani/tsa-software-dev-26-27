/**
 * Primary-source wording for each Torn QR reveal.
 */
import { type FamilyQuote, freezeQuote } from "../quote"
import type { QrFamilyId } from "./beats"

const hammingPaper = {
    author: "Richard W. Hamming",
    title: "Error Detecting and Error Correcting Codes, Bell System Technical Journal 29(2)",
    date: "1950",
    url: "https://zoo.cs.yale.edu/classes/cs323/doc/Hamming.pdf",
    language: "en",
    translation: { kind: "original-english" }
} as const

const entries: readonly FamilyQuote<QrFamilyId>[] = [
    {
        ...hammingPaper,
        family: "hamming-7-4",
        locator: "p. 152",
        checked: "Read on a scan of the journal pages, p. 152.",
        text: "From Table II we find that the first parity check involves positions 1, 3, 5, 7 […]; the second parity check, positions 2, 3, 6, 7, […]; and the third parity check, positions 4, 5, 6, 7 […]. This leaves positions 3, 5, 6, 7 as information positions.",
        voice: { kind: "inventor" }
    },
    {
        ...hammingPaper,
        family: "single-parity",
        locator: "p. 149",
        checked: "Read on a scan of the journal pages, p. 149.",
        text: "In the first n − 1 positions we put n − 1 digits of information. In the n-th position we place either 0 or 1, so that the entire n positions have an even number of 1’s.",
        voice: {
            kind: "not-the-inventor",
            relation: "he describes the single check before building his own code on it"
        }
    },
    {
        family: "grid-parity",
        author: "Computer Science Unplugged, University of Canterbury",
        title: "Activity 4: Card Flip Magic—Error Detection & Correction",
        date: "© 2002, 2005",
        locator: "p. 36",
        url: "https://classic.csunplugged.org/documents/activities/error-detection/unplugged-04-error_detection.pdf",
        checked: "Read in the activity PDF, p. 36.",
        language: "en",
        text: "By putting the bits into imaginary rows and columns, and adding parity bits to each row and column, we can not only detect if an error has occurred, but where it has occurred. The offending bit is changed back, and so we have performed error correction.",
        translation: { kind: "original-english" },
        voice: {
            kind: "not-the-inventor",
            relation: "a classroom activity that teaches the method"
        }
    },
    {
        family: "repetition-3",
        author: "John von Neumann",
        title: "Probabilistic Logics and the Synthesis of Reliable Organisms from Unreliable Components (Caltech lecture notes)",
        date: "1952",
        locator: "§8.3.1, p. 20",
        url: "https://archive.org/details/vonNeumann_Prob_Logics_Rel_Org_Unrel_Comp_Caltech_1952/page/n25",
        checked: "Read on the archive.org scan of the typed notes, p. 20.",
        language: "en",
        text: "Instead of running the incoming data into a single machine, the same information is simultaneously fed into a number of identical machines, and the result that comes out of a majority of these machines is assumed to be true.",
        translation: { kind: "original-english" },
        voice: { kind: "inventor" },
        caveat: "About copies of a machine, not copies of a message. The next paragraph uses three."
    },
    {
        family: "repetition-5",
        author: "Claude E. Shannon",
        title: "A Mathematical Theory of Communication, Bell System Technical Journal 27(3)",
        date: "1948",
        locator: "p. 410",
        url: "https://archive.org/details/bstj27-3-379",
        checked: "Read on the archive.org scan, p. 410.",
        language: "en",
        text: "For example, by repeating the message many times and by a statistical study of the different received versions of the message the probability of errors could be made very small.",
        translation: { kind: "original-english" },
        voice: {
            kind: "not-the-inventor",
            relation: "he mentions repeating as the obvious method, then shows one can do better"
        },
        caveat: "Says “many times”, not five."
    }
]

export const theirWords = Object.freeze(entries.map(freezeQuote))

/** Families we could not quote from a source we read, with the reason. */
export const unquoted: Readonly<Partial<Record<QrFamilyId, string>>> = Object.freeze({})
