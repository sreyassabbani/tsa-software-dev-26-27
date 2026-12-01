import type { TreatmentRule } from "./rule-create"

export function describeTreatmentRule(rule: TreatmentRule): string {
    const order = {
        arrival: "arrival order",
        reverse: "reverse arrival order",
        shuffle: "a random shuffle",
        id: "name order (A–H)",
        category: "wait-group order"
    }[rule.order]
    const positions = rule.positions.map((position) => position + 1).join(", ")
    return `${rule.separate ? "Separate shorter and longer waits, then give spots" : "Put everyone in one line and give spots"} ${positions} the new treatment, using ${order}.`
}
