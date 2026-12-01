import type { TranslateResult, Unavailable } from "@/app/translator/client"
import { type DetailKey, type Draft, newPart, type VotingRule } from "@/labs/fair-elections"

export type ReadingPhase =
    | { kind: "editing" }
    | { kind: "hand" }
    | { kind: "translating" }
    | { kind: "detail"; detail: DetailKey }
    | { kind: "compare"; rules: readonly [VotingRule, VotingRule, ...VotingRule[]] }
    | { kind: "read-back"; rule: VotingRule }
    | {
          kind: "could-not-read"
          reason: Unavailable["reason"] | "named-method" | "unsupported" | "stuck"
          draft?: Draft
      }

export function phaseFor(result: TranslateResult<"fair-elections">): ReadingPhase {
    if (result.kind === "readings") {
        const [first, second, ...remaining] = result.readings
        if (first && second) return { kind: "compare", rules: [first, second, ...remaining] }
        if (first) return { kind: "read-back", rule: first }
    }
    if (result.kind === "needs-detail") return { kind: "detail", detail: result.detail }
    if (result.kind === "unavailable") return { kind: "could-not-read", reason: result.reason }
    if (result.kind === "named-method") {
        return { kind: "could-not-read", reason: result.kind }
    }
    return { kind: "could-not-read", reason: "unsupported" }
}

/** Keep the move the learner already specified when switching to the editor. */
export function draftFromDetail(detail?: DetailKey): Draft | undefined {
    if (detail === "nobody-beats-all") {
        return { parts: [{ kind: "one-on-one", need: "all" }], tieBreak: "" }
    }
    if (detail === "points") return { parts: [newPart("points")], tieBreak: "" }
}
