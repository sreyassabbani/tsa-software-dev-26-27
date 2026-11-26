import { alphabetSize, letterIndex } from "./cipher"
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

export function quadgramScorer(ciphertext: string): (mapping?: readonly number[]) => number {
    const table = quadgramWeights()
    const input = Array.from(ciphertext, letterIndex)
    return (mapping = identity) => {
        let score = 0
        let a = mapping[input[0] as number] as number
        let b = mapping[input[1] as number] as number
        let c = mapping[input[2] as number] as number
        for (let i = 3; i < input.length; i++) {
            const d = mapping[input[i] as number] as number
            score += table[((a * alphabetSize + b) * alphabetSize + c) * alphabetSize + d] as number
            a = b
            b = c
            c = d
        }
        return score
    }
}

const identity = letterLogFrequency.map((_, i) => i)
