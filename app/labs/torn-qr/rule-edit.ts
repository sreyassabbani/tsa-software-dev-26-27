/** Changes to the learner's own steps. Nothing here can add a step. */
import { createQrRule, type QrRule, type QrRuleResult, type QrStep } from "@/labs/torn-qr"

export function replaceStep(rule: QrRule, index: number, step: QrStep): QrRuleResult {
    const steps = rule.steps.map((old, i) => (i === index ? step : old))
    return createQrRule({ starts: rule.starts, steps })
}

export function removeStep(rule: QrRule, index: number): QrRuleResult {
    const steps = rule.steps.filter((_, i) => i !== index)
    return createQrRule({ starts: rule.starts, steps })
}

/** Takes the value out of the list if it is there, and puts it in if not. */
export function toggle<T>(list: readonly T[], value: T): readonly T[] {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}
