/**
 * Any rule over four bits is a list of the messages that make it 1. Rules that mean
 * "odd or even number of 1s among some bits" are rewritten that way, so they read
 * simply and the learner can edit which bits they look at.
 */
import { ALL_WORDS, formatBits } from "./code"
import type { CheckWhen, QrStep } from "./rule"

export const allMessages: readonly string[] = ALL_WORDS.map(formatBits)

/** The 15 non-empty groups of message bits, smallest first. */
export const bitGroups: readonly (readonly number[])[] = Array.from({ length: 15 }, (_, i) =>
    [0, 1, 2, 3].filter((bit) => (i + 1) & (8 >> bit))
).sort((a, b) => a.length - b.length || (a[0] as number) - (b[0] as number))

export function checkOnes(covers: readonly number[], when: CheckWhen): readonly string[] {
    const wanted = when === "odd" ? 1 : 0
    return allMessages.filter(
        (message) => covers.filter((i) => message[i] === "1").length % 2 === wanted
    )
}

export function simplestStep(ones: readonly string[]): QrStep {
    const key = [...ones].sort().join()
    for (const covers of bitGroups) {
        for (const when of ["odd", "even"] as const) {
            if (checkOnes(covers, when).join() === key) return { kind: "check-bit", covers, when }
        }
    }
    return { kind: "table-bit", ones: [...ones].sort() }
}
