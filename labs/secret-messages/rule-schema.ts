/**
 * The rule grammar as JSON Schema, for a model's structured output. It uses only
 * what strict modes accept; `createRule` enforces every limit the schema can't.
 */
import { ruleLimits } from "./rule"

type Schema = Readonly<Record<string, unknown>>

const text: Schema = { type: "string" }
const whole: Schema = { type: "integer" }
const choice = (...values: string[]): Schema => ({ type: "string", enum: values })

function object(properties: Record<string, Schema>, description?: string): Schema {
    return {
        type: "object",
        ...(description ? { description } : {}),
        properties,
        required: Object.keys(properties),
        additionalProperties: false
    }
}

const variant = (kind: string, properties: Record<string, Schema>, description: string) =>
    object({ kind: choice(kind), ...properties }, description)

const amount: Schema = {
    anyOf: [
        variant(
            "fixed",
            { by: whole },
            "Every letter moves forward `by` places. Back is 26 minus."
        ),
        variant(
            "position",
            { from: choice("message", "word"), start: whole, step: whole },
            "The first letter moves `start`, each later letter `step` more than the one before. Counting restarts at each word when `from` is word."
        ),
        variant(
            "keyword",
            { keyword: text, after: choice("repeat", "message", "scrambled") },
            `Letters of a key word of at most ${ruleLimits.keyword} letters say how far (A=0). After it ends: repeat it, or use the message's own letters, or the scrambled letters.`
        ),
        variant(
            "pad",
            { key: { anyOf: [text, { type: "null" }] } },
            "A random key as long as the message. Use key null unless the exact letters were given."
        )
    ]
}

const step: Schema = {
    anyOf: [
        variant(
            "replace",
            { table: { type: "array", items: object({ from: text, to: text }) } },
            "Each `from` letter becomes `to`: a letter, a number up to 99 or one symbol. List only letters that change."
        ),
        variant("move", { amount }, "Move each letter forward in the alphabet."),
        variant(
            "reverse",
            { unit: choice("message", "word") },
            "Write the whole message backwards, or each word backwards in place."
        ),
        variant(
            "columns",
            { columns: whole },
            `Write in rows of ${ruleLimits.columns.min} to ${ruleLimits.columns.max} letters and read down the columns.`
        ),
        variant(
            "decoys",
            { every: whole, letters: text },
            `Add an extra letter after every ${ruleLimits.decoyEvery.min} to ${ruleLimits.decoyEvery.max} letters, using these ${ruleLimits.decoyLetters} or fewer letters in turn.`
        ),
        variant(
            "several-symbols",
            { spread: choice("light", "balanced") },
            "Letters become two-digit numbers and common letters get several. Must be last."
        )
    ]
}

export const ruleJsonSchema: Schema = object({ steps: { type: "array", items: step } })
