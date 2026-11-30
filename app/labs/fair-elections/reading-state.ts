import type { TranslateResult } from "@/app/translator/client"
import type { DetailKey, VotingRule } from "@/labs/fair-elections"

export type ReadingPhase =
    | { kind: "editing" }
    | { kind: "hand" }
    | { kind: "translating" }
    | { kind: "detail"; detail: DetailKey }
    | { kind: "compare"; rules: readonly [VotingRule, VotingRule, ...VotingRule[]] }
    | { kind: "read-back"; rule: VotingRule }
    | { kind: "could-not-read"; reason: "unavailable" | "named-method" | "unsupported" }

export function phaseFor(result: TranslateResult<"fair-elections">): ReadingPhase {
    if (result.kind === "readings") {
        const [first, second, ...remaining] = result.readings
        if (first && second) return { kind: "compare", rules: [first, second, ...remaining] }
        if (first) return { kind: "read-back", rule: first }
    }
    if (result.kind === "needs-detail") return { kind: "detail", detail: result.detail }
    if (result.kind === "unavailable" || result.kind === "named-method") {
        return { kind: "could-not-read", reason: result.kind }
    }
    return { kind: "could-not-read", reason: "unsupported" }
}
