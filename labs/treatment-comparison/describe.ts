import type { TreatmentRule } from "./rule-create"

export function describeTreatmentRule(rule: TreatmentRule): string {
    const order = {
        arrival: "arrival order",
        reverse: "reverse arrival order",
        shuffle: "a shuffled order",
        id: "ID order",
        category: "category order"
    }[rule.order]
    const positions = rule.positions.map((position) => position + 1).join(", ")
    return `${rule.separate ? "Within each category, put" : "Put"} positions ${positions} in the new-treatment group, using ${order}.`
}
