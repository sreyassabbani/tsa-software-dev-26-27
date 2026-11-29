/** What the invent screen holds: the learner's sentence, its reading and their own steps. */
import type { TranslateResult, Unavailable } from "@/app/translator/client"
import {
    buildDraft,
    createVotingRule,
    type DetailKey,
    type Draft,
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
