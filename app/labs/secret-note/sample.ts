/**
 * The learner's own steps on a short real-world sample, such as a geocache hint.
 * The engine's message constructor refuses short text (too little to count), so
 * this runs the steps on the letters directly and checks the way back.
 */
import { formatScrambled } from "@/app/labs/secret-messages/rule-view"
import type { Rule } from "@/labs/secret-messages/rule"
import { decryptRule, runRule, writeScrambled } from "@/labs/secret-messages/rule-run"
import { shapeOf } from "@/labs/secret-messages/shape"
import { elsewhere, type RevealId } from "./script"

export type Sample =
    /** `scrambled` is laid out like the sample; `back` is what undoing the steps gives. */
    | { readonly kind: "round-trip"; readonly scrambled: string; readonly back: string }
    /** The steps run, but undoing them doesn't give the same letters back. */
    | { readonly kind: "one-way"; readonly scrambled: string }

const lettersOf = (text: string) => text.replace(/[^a-zA-Z]/g, "").toUpperCase()

/** Puts the recovered letters back into the sample's own words and capitals. */
function inCase(text: string, letters: string): string {
    let index = 0
    return text.replace(/[a-zA-Z]/g, (char) => {
        const letter = letters[index++] ?? ""
        return char === char.toLowerCase() ? letter.toLowerCase() : letter
    })
}

export function runSample(rule: Rule, text: string): Sample {
    const letters = lettersOf(text)
    const shape = shapeOf(text)
    const written = writeScrambled(rule, runRule(rule, letters, shape))
    // Same letters count, all A to Z: keep the sample's own words and capitals.
    const scrambled =
        written.length === letters.length && /^[A-Z]*$/.test(written)
            ? inCase(text, written)
            : formatScrambled(text, written)
    const back = decryptRule(rule, written, shape)
    return back === letters
        ? { kind: "round-trip", scrambled, back: inCase(text, back) }
        : { kind: "one-way", scrambled }
}

export function outsideExample(rule: Rule, family?: RevealId) {
    const place =
        family === "caesar"
            ? elsewhere.geocache
            : family === "substitution"
              ? elsewhere.goldBug
              : undefined
    if (!place) return
    const sample = runSample(rule, place.sample)
    return sample.kind === "round-trip" ? { place, sample } : undefined
}
