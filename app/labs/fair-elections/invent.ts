/** What the invent screen holds: the learner's sentence, its reading and their own steps. */
import type { TranslateResult, Unavailable } from "@/app/translator/client"
import {
    buildDraft,
    createVotingRule,
    type DetailKey,
    type DirectCount,
    type Draft,
    type DraftPart,
    emptyDraft,
    mergeVotingReadings,
    type RuleResult,
    type VotingReading,
    type VotingRule
} from "@/labs/fair-elections"

export type Words =
    | { readonly kind: "blank" }
    | { readonly kind: "reading" }
    | {
          readonly kind: "readings"
          readonly readings: readonly VotingReading[]
          readonly picked?: number
      }
    | { readonly kind: "needs-detail"; readonly detail: DetailKey }
    | { readonly kind: "named-method" }
    | { readonly kind: "unsupported" }
    | Unavailable

export type Invent = {
    readonly way: "words" | "steps"
    readonly text: string
    readonly words: Words
    readonly draft: Draft
}

export const startInvent: Invent = {
    way: "words",
    text: "",
    words: { kind: "blank" },
    draft: emptyDraft
}

/** A changed sentence has no reading yet, so an old one can never be sent. */
export function withText(invent: Invent, text: string): Invent {
    return { ...invent, text, words: { kind: "blank" } }
}

export function withResult(invent: Invent, result: TranslateResult<"fair-elections">): Invent {
    if (result.kind === "unavailable") return { ...invent, way: "steps", words: result }
    if (result.kind === "readings") {
        const readings = mergeVotingReadings(result.readings)
        return { ...invent, words: { kind: "readings", readings } }
    }
    // Ballot counting has no use for the cipher labs' reasons, so both read the same here.
    if (result.kind === "not-a-cipher") return { ...invent, words: { kind: "unsupported" } }
    return { ...invent, words: result }
}

export function stepsResult(draft: Draft): RuleResult | { readonly kind: "unused-part" } {
    const built = buildDraft(draft)
    return built.kind === "rule" ? createVotingRule(built.input) : built
}

function draftPart(count: DirectCount): DraftPart {
    switch (count.kind) {
        case "points":
            return { kind: "points", points: count.points.map(String) }
        case "fewest-last":
            return { kind: "last-places" }
        case "one-on-one-wins":
            return { kind: "one-on-one", need: "most" }
        case "rounds":
            return {
                kind: "rounds",
                remove: count.remove.kind,
                until: count.until,
                points:
                    count.remove.kind === "fewest-points" ? count.remove.points.map(String) : [""]
            }
    }
}

export function draftFromRule({ count, tieBreak }: VotingRule): Draft {
    const parts: DraftPart[] =
        count.kind === "beats-everyone"
            ? [{ kind: "one-on-one", need: "all" }, draftPart(count.otherwise)]
            : [draftPart(count)]
    return { parts, tieBreak }
}

/** The one rule ready to send. Two readings are not a rule until one is picked. */
export function chosenRule({ way, words, draft }: Invent): VotingRule | undefined {
    if (way === "steps") {
        const made = stepsResult(draft)
        return made.kind === "valid" ? made.rule : undefined
    }
    if (words.kind !== "readings") return
    const index = words.readings.length === 1 ? 0 : words.picked
    return index === undefined ? undefined : words.readings[index]?.rule
}
