import { type Shape, shapeOf } from "./shape"

const validatedMessage = Symbol("validated message")

export type Message = {
    readonly [validatedMessage]: true
    readonly text: string
    readonly letters: string
    /** Where the words are in `letters`. */
    readonly shape: Shape
}

// At 300 letters, even a 10-letter key leaves about 30 observations per column.
// This allows frequency analysis a useful sample without promising a crack.
export const minimumLetters = 300

export type MessageResult =
    | { readonly kind: "valid"; readonly message: Message }
    | { readonly kind: "too-short"; readonly count: number; readonly minimum: number }

export function createMessage(text: string): MessageResult {
    const letters = text.replace(/[^a-zA-Z]/g, "").toUpperCase()
    if (letters.length < minimumLetters) {
        return { kind: "too-short", count: letters.length, minimum: minimumLetters }
    }
    return {
        kind: "valid",
        message: Object.freeze({
            [validatedMessage]: true as const,
            text,
            letters,
            shape: shapeOf(text)
        })
    }
}
