import { createArsenal, type Technique } from "../../engine/adversary"
import { type AutokeyEvidence, crackAutokey } from "./autokey"
import { crackDecoys, type DecoyEvidence } from "./decoys"
import { alKindi, friedman, givierge, kasiski, kerckhoffs, phelippes } from "./history"
import { type CapturedEvidence, readWithInstructions } from "./instructions"
import type { Invention } from "./invention"
import { crackRepeatingKey, type KasiskiEvidence } from "./kasiski"
import type { Era } from "./solvers"
import { type CountingEvidence, crackSubstitution, crackSymbols } from "./substitution"
import { crackTransposition, type TranspositionEvidence } from "./transposition"

export type Evidence =
    | CountingEvidence
    | KasiskiEvidence
    | AutokeyEvidence
    | TranspositionEvidence
    | DecoyEvidence
    | CapturedEvidence

const countingTechnique = {
    ...alKindi,
    id: "letter-counting",
    name: "Counting letters",
    // Hill climbing with quadgrams is a modern way to refine the historical frequency guess.
    refinement: "https://doi.org/10.1080/0161-119591883944",
    attempt({ behavior, ciphertext, message, pad, seed }) {
        if (pad.kind === "fresh") return { kind: "held" }
        let evidence: CountingEvidence
        if (behavior.kind === "single-alphabet") {
            evidence = crackSubstitution(ciphertext, seed, behavior.shift !== undefined)
        } else if (behavior.kind === "symbol-alphabet") {
            evidence = crackSymbols(ciphertext, seed)
        } else {
            return { kind: "held" }
        }
        // The answer verifies the completed guess after the ciphertext-only search.
        return evidence.plaintext === message.letters
            ? { kind: "broke", evidence }
            : { kind: "held" }
    }
} satisfies Technique<Invention, Evidence> & typeof alKindi & { readonly refinement: string }

const kasiskiTechnique = {
    ...kasiski,
    id: "kasiski",
    name: "Finding repeated chunks",
    attempt({ behavior, ciphertext, message, pad }) {
        if (pad.kind === "fresh" || behavior.kind !== "periodic" || !behavior.shiftsOnly) {
            return { kind: "held" }
        }
        const evidence = crackRepeatingKey(ciphertext)
        return evidence?.plaintext === message.letters
            ? { kind: "broke", evidence }
            : { kind: "held" }
    }
} satisfies Technique<Invention, Evidence> & typeof kasiski

const transpositionTechnique = {
    ...alKindi,
    id: "transposition",
    name: "Checking letter order",
    attempt({ behavior, ciphertext, message, pad }) {
        if (pad.kind === "fresh" || behavior.kind !== "transposition") {
            return { kind: "held" }
        }
        const evidence = crackTransposition(ciphertext)
        return evidence.plaintext === message.letters
            ? { kind: "broke", evidence }
            : { kind: "held" }
    }
} satisfies Technique<Invention, Evidence> & typeof alKindi

const decoyTechnique = {
    ...phelippes,
    id: "decoys",
    name: "Taking out extra letters",
    attempt({ behavior, ciphertext, message, pad, seed }) {
        if (pad.kind === "fresh" || behavior.kind !== "decoys" || !behavior.singleAlphabet) {
            return { kind: "held" }
        }
        const evidence = crackDecoys(ciphertext, seed, behavior.shift !== undefined)
        return evidence?.plaintext === message.letters
            ? { kind: "broke", evidence }
            : { kind: "held" }
    }
} satisfies Technique<Invention, Evidence> & typeof phelippes

const autokeyTechnique = {
    ...givierge,
    id: "autokey",
    name: "Guessing your starting word",
    attempt({ behavior, ciphertext, message, pad }) {
        if (
            pad.kind === "fresh" ||
            behavior.kind !== "aperiodic" ||
            behavior.primerLength === undefined
        ) {
            return { kind: "held" }
        }
        const evidence = crackAutokey(ciphertext)
        return evidence?.plaintext === message.letters
            ? { kind: "broke", evidence }
            : { kind: "held" }
    }
} satisfies Technique<Invention, Evidence> & typeof givierge

/** The captured instructions, finished with whatever had been published by then. */
function withInstructions(era: Era) {
    return ({ rule, ciphertext, message, pad, seed }: Invention) => {
        if (pad.kind === "fresh") return { kind: "held" } as const
        const evidence = readWithInstructions(rule, ciphertext, message.shape, seed, era)
        return evidence?.plaintext === message.letters
            ? ({ kind: "broke", evidence } as const)
            : ({ kind: "held" } as const)
    }
}

const instructionsTechnique = {
    ...kerckhoffs,
    id: "captured-instructions",
    name: "Reading your instructions",
    attempt: withInstructions("1883")
} satisfies Technique<Invention, Evidence> & typeof kerckhoffs

const countedInstructionsTechnique = {
    ...friedman,
    id: "instructions-and-letter-counts",
    name: "Reading your instructions, then comparing letter counts",
    attempt: withInstructions("1922")
} satisfies Technique<Invention, Evidence> & typeof friedman

/** The same captured instructions, once there is a way to work out a starting key. */
const laterInstructionsTechnique = {
    ...givierge,
    id: "instructions-and-starting-key",
    name: "Reading your instructions, then guessing your starting word",
    attempt: withInstructions("1925")
} satisfies Technique<Invention, Evidence> & typeof givierge

export const arsenal = createArsenal<Invention, Evidence>([
    countingTechnique,
    transpositionTechnique,
    decoyTechnique,
    kasiskiTechnique,
    instructionsTechnique,
    countedInstructionsTechnique,
    autokeyTechnique,
    laterInstructionsTechnique
])
