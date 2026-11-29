/** Test helpers: rules for the telegram, built only through the validating constructor. */
import { createRandom } from "../../engine/random"
import { alphabet } from "./cipher"
import type { Rule } from "./rule"
import { createRule } from "./rule-create"
import { telegram } from "./telegram"

export function randomLetters(length: number, seed: number): string {
    const random = createRandom(seed)
    return Array.from({ length }, () => alphabet[random.int(26)]).join("")
}

export function rule(...steps: unknown[]): Rule {
    const length = telegram.letters.length
    const made = createRule({ steps }, { letters: length, pad: randomLetters(length * 4, 5) })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}

export const move = (amount: object) => ({ kind: "move", amount })
export const fixed = (by: number) => move({ kind: "fixed", by })
export const climb = (from: "message" | "word", start = 1, step = 1) =>
    move({ kind: "position", from, start, step })
export const keyword = (word: string, after = "repeat") =>
    move({ kind: "keyword", keyword: word, after })
export const randomKey = move({ kind: "pad", key: null })
export const replace = (pairs: Record<string, string>) => ({
    kind: "replace",
    table: Object.entries(pairs).map(([from, to]) => ({ from, to }))
})
export const backwards = { kind: "reverse", unit: "message" }
export const wordsBackwards = { kind: "reverse", unit: "word" }
export const columns = (count: number) => ({ kind: "columns", columns: count })
export const extras = (every: number, letters = "XQ") => ({ kind: "decoys", every, letters })
export const symbols = { kind: "several-symbols", spread: "balanced" }
export const reversedAlphabet = replace(
    Object.fromEntries([...alphabet].map((letter, i) => [letter, alphabet[25 - i] as string]))
)
