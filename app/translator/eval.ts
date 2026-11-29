/** Scores a translator against sentences with known answers. Run by `bun run eval:translator`. */
import type { Translation } from "../../engine/translation"
import type { LabTranslator } from "./labs"

/** What a case accepts. A list means any one of them is fine. */
export type Expected =
    | { readonly kind: "readings"; readonly readings: readonly unknown[] }
    | { readonly kind: "needs-detail"; readonly detail: string | readonly string[] }
    | { readonly kind: "named-method" | "unsupported" }
    | { readonly kind: "not-a-cipher"; readonly what?: string }

export type EvalCase = {
    readonly category: string
    readonly text: string
    readonly expect: Expected | readonly Expected[]
}

/** A case as a lab's eval file writes it. Some list `accept` and give no category. */
export type WrittenCase = {
    readonly text: string
    readonly category?: string
    readonly expect?: unknown
    readonly accept?: unknown
}

export function readCase({ text, category, expect, accept }: WrittenCase): EvalCase {
    return {
        text,
        category: category ?? "uncategorized",
        expect: (expect ?? accept) as EvalCase["expect"]
    }
}

export function expectedOf({ expect }: EvalCase): readonly Expected[] {
    return Array.isArray(expect) ? expect : [expect as Expected]
}

/** A case's expected readings as the lab accepts them; nothing if any of them is invalid. */
export function expectedReadings(
    lab: LabTranslator,
    expected: Expected,
    text: string
): readonly unknown[] | undefined {
    if (expected.kind !== "readings") return
    const accepted = expected.readings.flatMap((reading) => {
        const result = lab.validate({ kind: "readings", readings: [reading] }, text)
        return result?.kind === "readings" ? result.readings : []
    })
    return accepted.length === expected.readings.length ? (accepted as never) : undefined
}

/** Readings are compared by what they do, so two ways of writing one rule both pass. */
function sameBehaviors(lab: LabTranslator, a: readonly unknown[], b: readonly unknown[]) {
    const count = (readings: readonly unknown[]) =>
        lab.distinct?.(readings as never) ??
        new Set(readings.map((reading) => JSON.stringify(reading))).size
    const both = count([...a, ...b])
    return count(a) === both && count(b) === both
}

export function matches(lab: LabTranslator, testCase: EvalCase, actual: Translation<unknown>) {
    return expectedOf(testCase).some((expected) => {
        if (expected.kind === "readings") {
            const wanted = expectedReadings(lab, expected, testCase.text)
            return (
                actual.kind === "readings" &&
                wanted !== undefined &&
                sameBehaviors(lab, wanted, actual.readings)
            )
        }
        if (expected.kind === "needs-detail") {
            const details = [expected.detail].flat()
            return actual.kind === "needs-detail" && details.includes(actual.detail)
        }
        if (expected.kind === "not-a-cipher") {
            return (
                actual.kind === "not-a-cipher" &&
                (expected.what === undefined || expected.what === actual.what)
            )
        }
        return actual.kind === expected.kind
    })
}

/** The value that `share` of the times are at or below (nearest rank). */
export function percentile(values: readonly number[], share: number): number | undefined {
    const sorted = values.toSorted((a, b) => a - b)
    return sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)]
}
