/**
 * Plain-data matching rule composed from raw choices, with no historical method names.
 */

export type MatchRule = {
    /** Who sends applications or offers first. */
    readonly proposer: "students" | "schools" | "one-list"
    /** Whether an early match locks immediately or can be replaced by a stronger applicant. */
    readonly seats: "locked" | "tentative"
}

export type RuleValidation =
    | { readonly kind: "valid"; readonly rule: MatchRule }
    | { readonly kind: "invalid"; readonly reason: string }

export function createMatchRule(input: unknown): RuleValidation {
    if (typeof input !== "object" || input === null) {
        return { kind: "invalid", reason: "Choose who applies and whether seats stay locked." }
    }
    const { proposer, seats } = input as Partial<MatchRule>
    if (proposer !== "students" && proposer !== "schools" && proposer !== "one-list") {
        return { kind: "invalid", reason: "Choose who gets to go first." }
    }
    if (seats !== "locked" && seats !== "tentative") {
        return { kind: "invalid", reason: "Choose whether an early seat locks or can trade up." }
    }
    if (proposer === "one-list" && seats === "tentative") {
        return {
            kind: "invalid",
            reason: "When one list picks in order, nobody applies later to replace a seat."
        }
    }
    return { kind: "valid", rule: { proposer, seats } }
}

export function describeMatchRule(rule: MatchRule): readonly string[] {
    if (rule.proposer === "one-list") {
        return [
            "Go down the student list in order (Maya, Noah, Priya, Sam).",
            "Give each student their highest open school and lock the seat."
        ]
    }
    const first =
        rule.proposer === "students"
            ? "Students apply to their top remaining school each round."
            : "Schools offer their seat to their top remaining student each round."
    const second =
        rule.seats === "locked"
            ? "Once a seat is filled, lock it permanently and skip taken seats later."
            : "Hold only the best offer so far; a better match later replaces an earlier hold."
    return [first, second]
}
