/**
 * What a translator may say, for any lab. A language model turns a learner's words
 * into one of these replies, and nothing else it writes reaches the app. Each lab
 * supplies its grammar, validates every reading with its own constructor and owns
 * the question asked for each missing detail.
 */
export type LabId =
    | "secret-messages"
    | "torn-qr"
    | "fair-elections"
    | "clap-patterns"
    | "treatment-comparison"

export type NotACipher = "hiding" | "code-words" | "other"

type Gap<Detail extends string> =
    /** The words leave out something only the learner can decide. */
    | { readonly kind: "needs-detail"; readonly detail: Detail }
    /** A method was named instead of steps described. */
    | { readonly kind: "named-method" }
    /** Hiding a message, swapping whole words, or something else outside the grammar's job. */
    | { readonly kind: "not-a-cipher"; readonly what: NotACipher }
    | { readonly kind: "unsupported" }

/** Validated: `readings` hold what the lab's constructor accepted. */
export type Translation<Reading, Detail extends string = string> =
    | { readonly kind: "readings"; readonly readings: readonly Reading[] }
    | Gap<Detail>

/** As received: `readings` are still unchecked data. */
export type TranslatorReply<Detail extends string = string> = Translation<unknown, Detail>

export const maxReadings = 6

const notACipher: readonly NotACipher[] = ["hiding", "code-words", "other"]
const kinds = ["readings", "needs-detail", "named-method", "not-a-cipher", "unsupported"] as const

/** Returns nothing when the data isn't a reply. Fields that don't belong to the kind are ignored. */
export function readTranslatorReply<Detail extends string>(
    input: unknown,
    details: readonly Detail[]
): TranslatorReply<Detail> | undefined {
    if (typeof input !== "object" || input === null) return
    const { kind, readings, detail, what } = input as Record<string, unknown>
    switch (kind) {
        case "readings":
            return Array.isArray(readings) && readings.length > 0
                ? { kind, readings: readings.slice(0, maxReadings) }
                : undefined
        case "needs-detail":
            return details.includes(detail as Detail)
                ? { kind, detail: detail as Detail }
                : undefined
        case "not-a-cipher":
            return notACipher.includes(what as NotACipher)
                ? { kind, what: what as NotACipher }
                : undefined
        case "named-method":
        case "unsupported":
            return { kind }
    }
}

export type ReadingCheck<Reading, Detail extends string> =
    | { readonly kind: "valid"; readonly reading: Reading }
    | { readonly kind: "invalid"; readonly detail?: Detail }

/**
 * Keeps the readings the lab accepts. If none survive, a missing detail becomes the
 * question to ask; otherwise the request is unsupported.
 */
export function checkReadings<Reading, Detail extends string>(
    reply: TranslatorReply<Detail>,
    check: (reading: unknown) => ReadingCheck<Reading, Detail>
): Translation<Reading, Detail> {
    if (reply.kind !== "readings") return reply
    const checked = reply.readings.map(check)
    const readings = checked.flatMap((result) => (result.kind === "valid" ? [result.reading] : []))
    if (readings.length > 0) return { kind: "readings", readings }
    for (const result of checked) {
        if (result.kind === "invalid" && result.detail !== undefined) {
            return { kind: "needs-detail", detail: result.detail }
        }
    }
    return { kind: "unsupported" }
}

/**
 * The reply as JSON Schema for structured output. It is one flat object because strict
 * modes require an object at the top: fields that don't apply to `kind` are null.
 */
export function translatorReplySchema(
    readingSchema: Readonly<Record<string, unknown>>,
    details: readonly string[]
) {
    const orNull = (schema: Readonly<Record<string, unknown>>) => ({
        anyOf: [schema, { type: "null" }]
    })
    return {
        type: "object",
        properties: {
            kind: { type: "string", enum: [...kinds] },
            readings: orNull({ type: "array", items: readingSchema }),
            detail: orNull({ type: "string", enum: [...details] }),
            what: orNull({ type: "string", enum: [...notACipher] })
        },
        required: ["kind", "readings", "detail", "what"],
        additionalProperties: false
    } as const
}
