/**
 * A card's opening as a short heading and the line under it. The split is at the
 * first sentence end outside quotation marks, so a learner's own sentence quoted
 * back is never cut in two.
 */
export function splitOpening(text: string): readonly [string, string] {
    let quoted = 0
    for (let at = 0; at < text.length - 1; at++) {
        const char = text[at]
        if (char === "“") quoted++
        if (char === "”") quoted = Math.max(0, quoted - 1)
        const ends = char === "." || char === "?" || char === "!"
        // A sentence can end on its closing quote: got “Under the bench.” Then…
        const close = text[at + 1] === "”" ? 1 : 0
        if (ends && quoted - close <= 0 && text[at + 1 + close] === " ") {
            return [text.slice(0, at + 1 + close), text.slice(at + 2 + close)]
        }
    }
    return [text, ""]
}
