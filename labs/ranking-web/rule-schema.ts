/**
 * Structured-output schema and behavior normalization for the Search lab translator.
 */
import type { RankRule } from "./rule"

export const detailKeys = ["how-to-score", "link-weight", "what-about-traps"] as const
export type RankDetailKey = (typeof detailKeys)[number]

type Schema = Readonly<Record<string, unknown>>

const orNull = (schema: Schema): Schema => ({ anyOf: [schema, { type: "null" }] })

export const rankRuleJsonSchema: Schema = {
    type: "object",
    properties: {
        linkWeight: {
            ...orNull({ type: "string", enum: ["each-link-one", "split-sender"] }),
            description:
                "each-link-one: every incoming link adds 1 vote regardless of sender. split-sender: each page shares or passes its importance across its outgoing links."
        },
        randomJump: {
            ...orNull({ type: "boolean" }),
            description:
                "true if a reader occasionally jumps to any random page; false if links only are followed (default false when linkWeight is each-link-one or traps are not mentioned)."
        }
    },
    required: ["linkWeight", "randomJump"],
    additionalProperties: false
}

export function behaviorKey(rule: RankRule): string {
    return rule.linkWeight === "each-link-one" ? "each-link-one" : `split:${rule.randomJump}`
}

/** Keeps one canonical reading per distinct behavior so duplicates never appear as choices. */
export function mergeRankReadings(rules: readonly RankRule[]): readonly RankRule[] {
    const seen = new Set<string>()
    const merged: RankRule[] = []
    for (const rule of rules) {
        const canonical: RankRule =
            rule.linkWeight === "each-link-one"
                ? { linkWeight: "each-link-one", randomJump: false }
                : rule
        const key = behaviorKey(canonical)
        if (seen.has(key)) continue
        seen.add(key)
        merged.push(canonical)
    }
    return merged
}
