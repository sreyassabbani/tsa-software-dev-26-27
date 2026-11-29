import { createArsenal, type Technique } from "../../engine/adversary"
import { type AutokeyEvidence, crackAutokey } from "./autokey"
import { crackDecoys, type DecoyEvidence } from "./decoys"
import { alKindi, givierge, kasiski, phelippes } from "./history"
import type { Invention } from "./invention"
import { crackRepeatingKey, type KasiskiEvidence } from "./kasiski"
import { type CountingEvidence, crackSubstitution } from "./substitution"
import { crackTransposition, type TranspositionEvidence } from "./transposition"

export type Evidence =
    | CountingEvidence
    | KasiskiEvidence
    | AutokeyEvidence
    | TranspositionEvidence
    | DecoyEvidence

const countingTechnique = {
    ...alKindi,
    id: "letter-counting",
    name: "Counting letters",
    // Hill climbing with quadgrams is a modern way to refine the historical frequency guess.
    refinement: "https://doi.org/10.1080/0161-119591883944",
    attempt({ behavior, ciphertext, message, pad, seed }) {
        if (pad.kind === "fresh" || behavior.kind !== "single-alphabet") {
            return { kind: "held" }
        }
        const evidence = crackSubstitution(ciphertext, seed, behavior.shift !== undefined)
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
    name: "Stripping decoys",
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
    name: "Recovering the autokey primer",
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

export const arsenal = createArsenal<Invention, Evidence>([
    countingTechnique,
    transpositionTechnique,
    decoyTechnique,
    kasiskiTechnique,
    autokeyTechnique
])
