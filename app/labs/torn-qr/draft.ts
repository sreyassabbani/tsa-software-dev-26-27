import {
    type CheckWhen,
    createQrRule,
    type QrRule,
    type QrStart,
    type QrStep,
    qrLimits
} from "@/labs/torn-qr"

export type EditStep =
    | QrStep
    | { kind: "new-square"; covers: readonly number[]; when: CheckWhen | "" }
    | { kind: "new-copy"; order: "" | "row" | "each" | "backwards"; times: number }

export type Draft = { starts: QrStart; steps: readonly EditStep[] }

export const defaultDraft: Draft = { starts: "message", steps: [] }

export function pending(step: EditStep): QrStep | undefined {
    if (step.kind === "new-square")
        return step.covers.length && step.when
            ? { kind: "check-bit", covers: step.covers, when: step.when }
            : undefined
    if (step.kind === "new-copy") {
        if (!step.order || !step.times) return
        if (step.order === "each") return { kind: "repeat", times: step.times }
        return {
            kind: "resend",
            times: step.times,
            order: step.order === "row" ? "same" : "backwards"
        }
    }
    return step
}

export const draftFor = (rule?: QrRule): Draft => rule ?? defaultDraft

function readStep(value: unknown): EditStep | undefined {
    if (!value || typeof value !== "object") return
    const step = value as Record<string, unknown>
    if (
        step.kind === "new-square" &&
        (step.when === "" || step.when === "odd" || step.when === "even") &&
        Array.isArray(step.covers) &&
        step.covers.length <= 4 &&
        step.covers.every((i) => i === 0 || i === 1 || i === 2 || i === 3) &&
        new Set(step.covers).size === step.covers.length
    )
        return { kind: step.kind, covers: step.covers, when: step.when }
    if (
        step.kind === "new-copy" &&
        (step.order === "" ||
            step.order === "row" ||
            step.order === "each" ||
            step.order === "backwards") &&
        (step.times === 0 ||
            step.times === 2 ||
            step.times === 3 ||
            step.times === 4 ||
            step.times === 5)
    )
        return { kind: step.kind, order: step.order, times: step.times }
    const checked = createQrRule({ starts: "message", steps: [value] })
    return checked.kind === "valid" ? checked.rule.steps[0] : undefined
}

export function readEditDraft(value: unknown): Draft | undefined {
    if (!value || typeof value !== "object") return
    const { starts, steps } = value as Record<string, unknown>
    if (starts !== "message" && starts !== "empty") return
    if (!Array.isArray(steps) || steps.length > qrLimits.steps) return
    const made = steps.flatMap((step) => {
        const found = readStep(step)
        return found ? [found] : []
    })
    if (made.length === steps.length) return { starts, steps: made }
}
