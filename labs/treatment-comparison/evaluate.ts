import type { Assignment } from "./assignment"

/** Both potential outcomes are simulator data, never inputs to assignment. */
export type Outcomes = Readonly<
    Record<string, { readonly usual: number; readonly treatment: number }>
>

export function evaluate(
    assignment: Extract<Assignment, { kind: "assigned" }>,
    outcomes: Outcomes
) {
    const ids = [...assignment.treatment, ...assignment.usual]
    if (
        ids.length === 0 ||
        assignment.treatment.length !== assignment.usual.length ||
        new Set(ids).size !== ids.length ||
        ids.some(
            (id) =>
                !outcomes[id] ||
                !Number.isFinite(outcomes[id].usual) ||
                !Number.isFinite(outcomes[id].treatment)
        )
    ) {
        throw new RangeError("Outcomes must cover two distinct, equal-sized groups.")
    }
    const outcome = (id: string) => {
        const value = outcomes[id]
        if (!value) throw new RangeError("Missing outcome.")
        return value
    }
    const mean = (values: readonly number[]) =>
        values.reduce((sum, value) => sum + value, 0) / values.length
    const treatmentMean = mean(assignment.treatment.map((id) => outcome(id).treatment))
    const usualMean = mean(assignment.usual.map((id) => outcome(id).usual))
    return {
        treatmentMean,
        usualMean,
        estimate: treatmentMean - usualMean,
        trueDifference: mean(ids.map((id) => outcome(id).treatment - outcome(id).usual))
    }
}
