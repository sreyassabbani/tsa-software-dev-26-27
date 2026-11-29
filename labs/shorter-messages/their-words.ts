/**
 * Primary-source wording for each Shorter Messages reveal.
 */
import { type FamilyQuote, freezeQuote } from "../quote"
import type { CompressionFamilyId } from "./beats"

const entries: readonly FamilyQuote<CompressionFamilyId>[] = [
    {
        family: "huffman",
        author: "David A. Huffman",
        title: "A Method for the Construction of Minimum-Redundancy Codes, Proceedings of the I.R.E. 40(9)",
        date: "1952",
        locator: "p. 1099",
        url: "https://www.csd.uoc.gr/~hy474/bibliography/Huffman.pdf",
        checked: "Read on a scan of the printed article, p. 1099.",
        language: "en",
        text: "Once this has been done, these two messages are equivalent to a single composite message. […] The procedure is applied again and again until the number of members in the most recently formed auxiliary message ensemble is reduced to two.",
        translation: { kind: "original-english" },
        voice: { kind: "inventor" }
    },
    {
        family: "prefix-free",
        author: "Robert M. Fano",
        title: "The Transmission of Information, MIT Research Laboratory of Electronics Technical Report 65",
        date: "1949",
        locator: "pp. 8–9",
        url: "https://archive.org/details/fano-tr65.7z/page/n10",
        checked: "Read on the archive.org scan, from the foot of p. 8 onto p. 9.",
        language: "en",
        text: "The messages are first arranged in order of their probabilities, which can be easily computed if the probabilities of the choices are known. The divisions in groups and subgroups are then made successively without changing the order of the messages, as illustrated in Figure 2.",
        translation: { kind: "original-english" },
        voice: { kind: "inventor" },
        caveat: "One way to build such a code; the sentence doesn’t state the no-code-starts-another property."
    },
    {
        family: "fixed-length",
        author: "American Standards Association, committee X3",
        title: "American Standard Code for Information Interchange, X3.4-1963",
        date: "1963",
        locator: "§3, p. 5",
        url: "https://www.sensitiveresearch.com/Archive/CharCodeHist/X3.4-1963/index.html",
        checked: "Read on the page scan of p. 5 linked from this index.",
        language: "en",
        text: "Standard 7-bit set code positional order and notation are shown below with b₇ the high-order, and b₁ the low-order, bit position.",
        translation: { kind: "original-english" },
        voice: { kind: "inventor" }
    }
]

export const theirWords = Object.freeze(entries.map(freezeQuote))

/** Families we could not quote from a source we read, with the reason. */
export const unquoted: Readonly<Partial<Record<CompressionFamilyId, string>>> = Object.freeze({
    "frequency-ordered":
        "Vail’s 1845 description prints the telegraph alphabet but we found no sentence there saying common letters got short signals."
})
