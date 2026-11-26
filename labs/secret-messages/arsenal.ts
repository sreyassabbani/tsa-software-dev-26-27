import { createArsenal, type Technique } from "../../engine/adversary"
import { type AutokeyEvidence, crackAutokey } from "./autokey"
import { alKindi, givierge, kasiski } from "./history"
import type { Invention } from "./invention"
import { crackRepeatingKey, type KasiskiEvidence } from "./kasiski"
import { type CountingEvidence, crackSubstitution } from "./substitution"

export type Evidence = CountingEvidence | KasiskiEvidence | AutokeyEvidence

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
    kasiskiTechnique,
    autokeyTechnique
])
