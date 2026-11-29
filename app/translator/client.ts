/**
 * How screens ask for a learner's words to be turned into a lab's grammar.
 *
 * Contract:
 * - Resolves, never rejects, including when `signal` aborts (reported as "timeout").
 * - A "readings" result holds only values the lab's constructor accepted, merged so
 *   that no two behave the same. Screens still merge again against the learner's own
 *   message (`mergeReadings`) before showing them.
 * - "unavailable" means no answer at all: offer the by-hand way in and keep the text.
 * - No text written by a model is part of any result.
 *
 * The service isn't built yet, so every call reports that there is no model.
 */
import type { LabId, Translation } from "@/engine/translation"
import type { DetailKey as VotingDetailKey, VotingRule } from "@/labs/fair-elections"
import type { DetailKey, Rule } from "@/labs/secret-messages"
import type { QrDetailKey, QrRule } from "@/labs/torn-qr"

/** What each lab reads out of a sentence. Labs without a grammar yet are `unknown`. */
export type LabReadings = {
    readonly "secret-messages": { readonly reading: Rule; readonly detail: DetailKey }
    readonly "torn-qr": { readonly reading: QrRule; readonly detail: QrDetailKey }
    readonly "fair-elections": { readonly reading: VotingRule; readonly detail: VotingDetailKey }
}

export type Unavailable = {
    readonly kind: "unavailable"
    readonly reason: "offline" | "timeout" | "no-model" | "error"
}

export type TranslateResult<Lab extends LabId = LabId> =
    | Translation<LabReadings[Lab]["reading"], LabReadings[Lab]["detail"]>
    | Unavailable

export function translate<Lab extends LabId>(
    _lab: Lab,
    _text: string,
    _signal?: AbortSignal
): Promise<TranslateResult<Lab>> {
    return Promise.resolve({ kind: "unavailable", reason: "no-model" })
}
