/**
 * Recognizing what a learner invented.
 *
 * An invention is recognized by how it behaves, not by which blocks built it.
 * A learner who stacks a letter swap on top of a shift still built a cipher
 * where each letter always becomes the same symbol, and that behavior is what
 * Al-Kindi's attack exploits. So each historical method is described by a test
 * of behavior, checked from most specific to least specific.
 */

/** A historical method, described by a test of behavior. */
export type Family<Subject> = {
    readonly id: string
    /** As it appears on screen: "Bellaso's cipher". */
    readonly name: string
    /** Who published it: "Giovan Battista Bellaso". */
    readonly by: string
    /** When: 1553. */
    readonly year: number
    /** Whether the subject behaves like a member of this family. */
    readonly matches: (subject: Subject) => boolean
}

export type Recognition<Subject> =
    | { readonly kind: "recognized"; readonly family: Family<Subject> }
    | { readonly kind: "unknown" }

/**
 * The first family the subject matches. Families must be listed most specific
 * first: a one-time pad is also a many-alphabet cipher, and the learner should
 * hear the more precise name.
 */
export function recognize<Subject>(
    subject: Subject,
    families: readonly Family<Subject>[]
): Recognition<Subject> {
    for (const family of families) {
        if (family.matches(subject)) {
            return { kind: "recognized", family }
        }
    }
    return { kind: "unknown" }
}

export type BehaviorComparison<I, O> =
    | { readonly kind: "identical"; readonly checked: number }
    | {
          readonly kind: "different"
          readonly checked: number
          /** The fraction of inputs where both gave the same output, from 0 to 1. */
          readonly agreement: number
          readonly firstDifference: { readonly input: I; readonly ours: O; readonly theirs: O }
      }

/**
 * Runs two behaviors on the same inputs and reports where they disagree. This is
 * how the app finds the case that separates a learner's voting rule from Borda's.
 */
export function compareBehavior<I, O>(
    ours: (input: I) => O,
    theirs: (input: I) => O,
    inputs: readonly I[],
    equals: (a: O, b: O) => boolean = Object.is
): BehaviorComparison<I, O> {
    if (inputs.length === 0) {
        throw new RangeError("comparing behavior needs at least one input")
    }

    let agreements = 0
    let firstDifference: { input: I; ours: O; theirs: O } | undefined
    for (const input of inputs) {
        const oursOutput = ours(input)
        const theirsOutput = theirs(input)
        if (equals(oursOutput, theirsOutput)) {
            agreements++
        } else if (firstDifference === undefined) {
            firstDifference = { input, ours: oursOutput, theirs: theirsOutput }
        }
    }

    if (firstDifference === undefined) {
        return { kind: "identical", checked: inputs.length }
    }
    return {
        kind: "different",
        checked: inputs.length,
        agreement: agreements / inputs.length,
        firstDifference
    }
}
