/**
 * The rule grammar as JSON Schema, for a model's structured output. It uses only
 * what strict modes accept; `createVotingRule` enforces every limit the schema can't.
 */
import { ruleLimits, tieBreaks } from "./rule"

type Schema = Readonly<Record<string, unknown>>

const choice = (...values: readonly string[]): Schema => ({ type: "string", enum: [...values] })
const orNull = (schema: Schema): Schema => ({ anyOf: [schema, { type: "null" }] })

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

const points: Schema = {
    type: "array",
    items: { type: "number" },
    description: `Points for a ballot's 1st place, 2nd place and so on: at most ${ruleLimits.places} numbers from 0 to ${ruleLimits.points}. Later places get 0.`
}

const removal: Schema = {
    anyOf: [
        variant("fewest-first", {}, "Remove whoever is 1st on the fewest ballots."),
        variant("most-last", {}, "Remove whoever is last on the most ballots."),
        variant("fewest-points", { points }, "Remove whoever has the fewest points."),
        variant(
            "loses-one-on-one",
            {},
            "The two with the fewest 1st choices meet one-on-one and the loser leaves."
        )
    ]
}

const direct: readonly Schema[] = [
    variant("points", { points }, "Add up points for places. Most points wins."),
    variant("fewest-last", {}, "One count: whoever is last on the fewest ballots wins."),
    variant(
        "one-on-one-wins",
        {},
        "Compare every pair. Whoever wins the most one-on-one matchups wins."
    ),
    variant(
        "rounds",
        { remove: removal, until: orNull(choice("majority", "one-left")) },
        "Remove one candidate per round and recount. Stop at a majority of 1st choices, or when one is left. Use until null if the words don't say."
    )
]

const count: Schema = {
    anyOf: [
        ...direct,
        variant(
            "beats-everyone",
            { otherwise: orNull({ anyOf: direct }) },
            "Whoever wins every one-on-one matchup wins. `otherwise` decides when nobody does; null if the words don't say."
        )
    ]
}

export const votingRuleJsonSchema: Schema = object({
    count,
    tieBreak: {
        ...orNull(choice(...tieBreaks)),
        description:
            "next-choices compares second choices among tied candidates, then third choices, then alphabetical order."
    }
})
