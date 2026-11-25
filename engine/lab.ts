/**
 * The contract every lab implements. A lab is data plus a few small functions
 * on top of the shared engine: the adversary's arsenal, the historical methods
 * it can recognize, and the three cinematic beats.
 */
import type { Arsenal, AttackOutcome } from "./adversary"
import type { Family, Recognition } from "./recognition"
import type { StandardVisual, Timeline } from "./timeline"

/** A piece the learner invents with. */
export type BlockSpec = {
    readonly id: string
    /** A verb phrase on the chip: "Swap letters". */
    readonly name: string
    /** One line under it: "Each letter always becomes the same other letter." */
    readonly summary: string
}

/** One number that says what an invention costs or achieves, measured on real data. */
export type Measurement = {
    readonly id: string
    readonly label: string
    readonly value: number
    readonly unit: string
    readonly better: "higher" | "lower"
}

/** Where the method that won is running today, and one real thing to try. */
export type LifeLink = {
    readonly headline: string
    readonly action: string
}

export type Lab<Invention, Evidence, Visual = StandardVisual> = {
    readonly id: string
    /** "Secret Messages". */
    readonly title: string
    /** The question the learner answers by inventing: "Make a cipher nobody can read." */
    readonly question: string
    readonly blocks: readonly BlockSpec[]
    readonly arsenal: Arsenal<Invention, Evidence>
    /** Historical methods, most specific first. */
    readonly families: readonly Family<Invention>[]
    /** The year the adversary starts in. */
    readonly firstEra: number
    readonly measure: (invention: Invention) => readonly Measurement[]
    /** The problem and its stakes, with no solution. */
    readonly open: Timeline<Visual>
    /** The adversary breaking this particular invention. */
    readonly crux: (
        invention: Invention,
        outcome: Extract<AttackOutcome<Invention, Evidence>, { kind: "broken" }>
    ) => Timeline<Visual>
    /** The inventor's story, with the learner's invention beside theirs. */
    readonly reveal: (invention: Invention, found: Recognition<Invention>) => Timeline<Visual>
    readonly life: LifeLink
}
