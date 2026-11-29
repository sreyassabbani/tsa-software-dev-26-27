/**
 * The rule grammar as JSON Schema, for a model's structured output. It uses only
 * what strict modes accept; `createQrRule` enforces every limit the schema can't.
 */
import { qrLimits } from "./rule"

type Schema = Readonly<Record<string, unknown>>

const whole: Schema = { type: "integer" }
const choice = (...values: string[]): Schema => ({ type: "string", enum: values })
const list = (items: Schema): Schema => ({ type: "array", items })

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

const { min, max } = qrLimits.times
const bits = "`covers` lists message bits counted from 0: 0 is the first bit and 3 is the last."

const step: Schema = {
    anyOf: [
        variant(
            "repeat",
            { times: whole },
            `Every bit sent so far goes out ${min} to ${max} times in a row before the next one: 10 sent 3 times is 111000.`
        ),
        variant(
            "resend",
            { times: whole, order: choice("same", "backwards") },
            `Everything sent so far goes out again, so it appears ${min} to ${max} times in all. \`backwards\` reverses the later copies.`
        ),
        variant(
            "check-bit",
            { covers: list(whole), when: choice("odd", "even") },
            `Adds one bit that is 1 when the covered bits hold an odd (or even) number of 1s. With one covered bit, odd is a copy of it and even is its opposite. ${bits}`
        ),
        variant(
            "count",
            { covers: list(whole) },
            `Adds the number of 1s among the covered bits, written in binary (3 digits for four bits, 2 for two or three, 1 for one). ${bits}`
        ),
        variant(
            "table-bit",
            { ones: list({ type: "string" }) },
            "Adds one bit that is 1 exactly when the message is one of `ones`, each a string of four 1s and 0s. Use only when no other step says it."
        )
    ]
}

export const qrRuleJsonSchema: Schema = object({
    starts: choice("message", "empty"),
    steps: list(step)
})
