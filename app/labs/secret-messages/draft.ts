/**
 * The shape of the learner's work on the invent screen. It imports only types, so
 * pages that merely read a saved draft don't carry the whole codebreaker with them.
 */
import type { NotACipher } from "@/engine/translation"
import type { DetailKey } from "@/labs/secret-messages/details"
import type { WorkedExample } from "@/labs/secret-messages/infer"
import type { Rule } from "@/labs/secret-messages/rule"

/** How the learner got to a rule. The reveal shows their own words when they typed them. */
export type Via =
    | { readonly kind: "words"; readonly said: string }
    | { readonly kind: "hand" }
    | { readonly kind: "edited" }

export type Notice =
    | { readonly kind: "needs-detail"; readonly detail: DetailKey }
    | { readonly kind: "named-method" }
    | { readonly kind: "not-a-cipher"; readonly what: NotACipher }
    | { readonly kind: "unsupported" }
    | { readonly kind: "unavailable" }
    /** The example worked by hand doesn't yet settle on a rule. */
    | { readonly kind: "example"; readonly reason: string }

export type Shown =
    | { readonly kind: "asking"; readonly notice?: Notice }
    | { readonly kind: "choosing"; readonly via: Via; readonly rules: readonly Rule[] }
    | {
          readonly kind: "chosen"
          readonly via: Via
          readonly rule: Rule
          /** Letters a hand-worked example never showed. */
          readonly unseen: readonly string[]
      }

export type Answer = { readonly detail: DetailKey; readonly text: string }

export type InventDraft = {
    readonly way: "words" | "hand"
    readonly sentence: string
    readonly answers: readonly Answer[]
    /** How many opening words the learner is asked to scramble, and their version. */
    readonly words: number
    readonly example: string
    /** Up to three additional separate examples entered beside the opening one. */
    readonly extraExamples?: readonly WorkedExample[]
    readonly shown: Shown
}

export const sentenceLimit = 400
const firstWords = 3

export const blankDraft: InventDraft = {
    way: "words",
    sentence: "",
    answers: [],
    words: firstWords,
    example: "",
    shown: { kind: "asking" }
}

export const chosenRule = ({ shown }: InventDraft): Rule | undefined =>
    shown.kind === "chosen" ? shown.rule : undefined

/** The last rule that was broken, kept so a repair that changes nothing is noticed. */
export type Sent = { readonly rule: Rule; readonly messageText: string; readonly attack: string }
