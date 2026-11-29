import { alphabetSize } from "./cipher"
import stats from "./english-data.json"

// Ten public-domain books, Project Gutenberg editions (GITenberg mirrors).
// Count ASCII letters and overlapping four-letter sequences within each book.
// Use the body between the Gutenberg markers, excluding the end-of-book byline.
export const corpus = [
    "https://www.gutenberg.org/ebooks/84", // Frankenstein
    "https://www.gutenberg.org/ebooks/76", // Adventures of Huckleberry Finn
    "https://www.gutenberg.org/ebooks/98", // A Tale of Two Cities
    "https://www.gutenberg.org/ebooks/145", // Middlemarch
    "https://www.gutenberg.org/ebooks/768", // Wuthering Heights
    "https://www.gutenberg.org/ebooks/1260", // Jane Eyre
    "https://www.gutenberg.org/ebooks/1342", // Pride and Prejudice
    "https://www.gutenberg.org/ebooks/1400", // Great Expectations
    "https://www.gutenberg.org/ebooks/1661", // The Adventures of Sherlock Holmes
    "https://www.gutenberg.org/ebooks/2701" // Moby-Dick
] as const

const firstCode = "A".charCodeAt(0)
const cube = alphabetSize ** 3

const totalLetters = stats.letterCounts.reduce((sum, count) => sum + count, 0)
export const letterLogFrequency = stats.letterCounts.map((count) => Math.log(count / totalLetters))
export const lettersByFrequency = stats.letterCounts
    .map((_, i) => i)
    .sort((a, b) => (stats.letterCounts[b] as number) - (stats.letterCounts[a] as number))

// Each three-character record carries a 12-bit index delta and a 6-bit score.
// Retained counts (at least 8) use round(5 * log2(count / 4)); unseen grams score 0.
// A zero score advances the index across a gap without adding a gram.
const base64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
let weights: Uint8Array | undefined

function quadgramWeights(): Uint8Array {
    if (weights !== undefined) {
        return weights
    }
    const table = new Uint8Array(alphabetSize ** 4)
    let index = 0
    for (const line of stats.quadgrams) {
        for (let i = 0; i < line.length; i += 3) {
            index += base64.indexOf(line[i] as string) * 64 + base64.indexOf(line[i + 1] as string)
            table[index] = base64.indexOf(line[i + 2] as string)
        }
    }
    weights = table
    return table
}

/** A–Z as 0–25. A plain loop, because every version of a rule is scored through here. */
export function codes(text: string): Uint8Array {
    const out = new Uint8Array(text.length)
    for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) - firstCode
    return out
}

/** The score of every run of four letters, added up. */
function total(table: Uint8Array, letters: Uint8Array): number {
    let score = 0
    // The last four letters kept as one number, with the oldest dropped each time.
    let gram = 0
    for (let i = 0; i < letters.length; i++) {
        gram = (gram % cube) * alphabetSize + (letters[i] as number)
        if (i >= 3) score += table[gram] as number
    }
    return score
}

/**
 * How English a text looks once each letter is mapped. `moved` is how far each
 * place was moved after the mapping's letters were chosen, and is taken off again.
 */
export function quadgramScorer(
    ciphertext: string,
    moved?: readonly number[]
): (mapping?: readonly number[]) => number {
    const table = quadgramWeights()
    const input = codes(ciphertext)
    const back = moved
        ? Uint8Array.from(moved, (by) => (alphabetSize - by) % alphabetSize)
        : new Uint8Array(input.length)
    const identity = Array.from({ length: alphabetSize }, (_, i) => i)
    return (mapping = identity) => {
        let score = 0
        let a = 0
        let b = 0
        let c = 0
        for (let i = 0; i < input.length; i++) {
            let d = (mapping[input[i] as number] as number) + (back[i] as number)
            if (d >= alphabetSize) d -= alphabetSize
            if (i >= 3)
                score += table[
                    ((a * alphabetSize + b) * alphabetSize + c) * alphabetSize + d
                ] as number
            a = b
            b = c
            c = d
        }
        return score
    }
}

/** An average, so a reading isn't preferred merely for keeping more letters. */
export function englishness(text: string): number {
    return total(quadgramWeights(), codes(text)) / Math.max(1, text.length - 3)
}
