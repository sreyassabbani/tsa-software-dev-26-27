/** Where the words are in a run of letters, so rules can count or reverse within a word. */

/** The length of each word, in order. */
export type Shape = { readonly words: readonly number[] }

export function shapeOf(text: string): Shape {
    return Object.freeze({
        words: Object.freeze(
            text
                .split(/\s+/)
                .map((part) => part.replace(/[^a-zA-Z]/g, "").length)
                .filter((length) => length > 0)
        )
    })
}

/** Exactly `length` letters of words, repeating the shape when a probe runs longer than it. */
export function fitShape({ words }: Shape, length: number): Shape {
    const fitted: number[] = []
    for (let i = 0, left = length; left > 0; i++) {
        const size = Math.min(left, words[i % words.length] ?? left)
        fitted.push(size)
        left -= size
    }
    return { words: fitted }
}

/** Each letter's 0-based place inside its word. */
export function wordPlaces({ words }: Shape): readonly number[] {
    return words.flatMap((size) => Array.from({ length: size }, (_, i) => i))
}

export function mapWords(letters: string, { words }: Shape, change: (part: string) => string) {
    let start = 0
    return words
        .map((size) => {
            const part = letters.slice(start, start + size)
            start += size
            return change(part)
        })
        .join("")
}

/** An extra letter belongs to the word of the letter it follows. */
export function shapeAfterDecoys({ words }: Shape, every: number): Shape {
    let end = 0
    return {
        words: words.map((size) => {
            const start = end
            end += size
            return size + Math.floor(end / every) - Math.floor(start / every)
        })
    }
}
