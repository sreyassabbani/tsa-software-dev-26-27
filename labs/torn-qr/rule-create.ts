/** The only way a rule enters the engine: from the translator, from examples or from an editor. */
import type { QrDetailKey } from "./details"
import { countWidth, type QrRule, type QrStep, qrLimits } from "./rule"
import { covers, fields, oneOf, Refusal, refuse, times, unreadable } from "./rule-input"
import { allMessages, checkOnes, simplestStep } from "./table"

export type QrRuleResult =
    | { readonly kind: "valid"; readonly rule: QrRule }
    | {
          readonly kind: "invalid"
          readonly reason: string
          readonly detail?: QrDetailKey
          readonly stepIndex?: number
      }

/** A square of the 4 bits with each row and column checked, kept as shorthand for four steps. */
const gridGroups = [
    [0, 1],
    [2, 3],
    [0, 2],
    [1, 3]
]

function createStep(input: unknown): readonly QrStep[] {
    const kind = (input as { kind?: unknown } | null)?.kind
    if (kind === "repeat") {
        const data = fields(input, ["kind", "times"])
        return [{ kind, times: times(data.times, qrLimits.times) }]
    }
    if (kind === "resend") {
        const data = fields(input, ["kind", "times", "order"])
        const order = oneOf(data.order, ["same", "backwards"], "repeat-order")
        return [{ kind, times: times(data.times, qrLimits.times), order }]
    }
    if (kind === "check-bit") {
        const data = fields(input, ["kind", "covers", "when"])
        const when = oneOf(data.when, ["odd", "even"], "bit-meaning")
        return [{ kind, covers: covers(data.covers), when }]
    }
    if (kind === "count") {
        return [{ kind, covers: covers(fields(input, ["kind", "covers"]).covers) }]
    }
    if (kind === "table-bit") {
        const { ones } = fields(input, ["kind", "ones"])
        const reason = "Say which messages make that bit a 1, using four 1s and 0s each."
        if (!Array.isArray(ones) || ones.some((message) => !allMessages.includes(message))) {
            refuse(reason, "bit-meaning")
        }
        return [simplestStep([...new Set(ones as string[])])]
    }
    if (kind === "grid-parity") {
        fields(input, ["kind"])
        return gridGroups.map((group) => simplestStep(checkOnes(group, "odd")))
    }
    return refuse(unreadable)
}

function lengthAfter(length: number, step: QrStep): number {
    if (step.kind === "repeat" || step.kind === "resend") return length * step.times
    return length + (step.kind === "count" ? countWidth(step.covers.length) : 1)
}

function freeze(step: QrStep): QrStep {
    if ("covers" in step) Object.freeze(step.covers)
    if ("ones" in step) Object.freeze(step.ones)
    return Object.freeze(step)
}

export function createQrRule(input: unknown): QrRuleResult {
    const steps: QrStep[] = []
    try {
        const data = fields(input, ["starts", "steps"])
        const starts = oneOf(data.starts, ["message", "empty"], "what-to-send")
        const list = data.steps
        if (!Array.isArray(list)) refuse(unreadable)
        const tooMany = `Keep what you send to ${qrLimits.bits} bits or fewer.`
        if (list.length > qrLimits.steps) refuse(tooMany)
        let length = starts === "message" ? 4 : 0
        for (const candidate of list) {
            for (const step of createStep(candidate)) {
                if (length === 0 && (step.kind === "repeat" || step.kind === "resend")) {
                    refuse("There is nothing to repeat yet.", "what-to-send")
                }
                length = lengthAfter(length, step)
                if (length > qrLimits.bits) refuse(tooMany)
                steps.push(freeze(step))
            }
        }
        if (length === 0) refuse("Your rule doesn’t send anything yet.", "what-to-send")
        const rule = Object.freeze({ starts, steps: Object.freeze(steps) }) as QrRule
        return { kind: "valid", rule }
    } catch (error) {
        if (!(error instanceof Refusal)) throw error
        return {
            kind: "invalid",
            reason: error.reason,
            detail: error.detail,
            stepIndex: steps.length
        }
    }
}
