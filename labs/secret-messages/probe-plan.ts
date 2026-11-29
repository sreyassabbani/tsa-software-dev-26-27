/** How long the probes must be for black-box measurement to see a rule's pattern. */
import type { Rule } from "./rule"

const periodProbeBudget = 16_384

function greatestCommonDivisor(a: number, b: number): number {
    while (b !== 0) {
        const remainder = a % b
        a = b
        b = remainder
    }
    return a
}

export function probePlan(rule: Rule, length: number) {
    let probeLength = length
    let jointCycle = 1
    const repeats = (every: number) => {
        if (jointCycle * 2 > periodProbeBudget) return
        jointCycle *= every / greatestCommonDivisor(jointCycle, every)
        if (jointCycle * 2 > periodProbeBudget) jointCycle = Number.POSITIVE_INFINITY
    }
    for (const step of rule.steps) {
        if (step.kind !== "move") continue
        const { amount } = step
        if (amount.kind === "keyword") {
            if (amount.after === "repeat") repeats(amount.keyword.length)
            else probeLength = Math.max(probeLength, amount.keyword.length * 2 + 1)
        }
        if (amount.kind === "position" && amount.from === "message") {
            repeats(26 / greatestCommonDivisor(26, amount.step))
        }
    }
    // Two joint cycles let the probes distinguish the true period from smaller
    // coincidences. Cap the extra work when coprime lengths compound.
    probeLength = Math.max(probeLength, Math.min(jointCycle * 2, periodProbeBudget))
    return { probeLength, jointCycle }
}
