/**
 * The learner's own steps on a short real-world sample, such as a geocache hint.
 * The engine's message constructor refuses short text (too little to count), so
 * this runs the steps on the letters directly and checks the way back.
 */
import { formatScrambled } from "@/app/labs/secret-messages/rule-view"
import { createRule, type Rule } from "@/labs/secret-messages"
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
    if (sample.kind !== "round-trip") return

    return family === "caesar"
        ? ({
              kind: "geocache",
              place: elsewhere.geocache,
              sample,
              adapted: geocachingHint()
          } as const)
        : ({ kind: "directions", place: elsewhere.goldBug, sample } as const)
}

function geocachingHint(): string {
    const { distance, sample } = elsewhere.geocache
    const made = createRule(
        { steps: [{ kind: "move", amount: { kind: "fixed", by: distance } }] },
        { letters: lettersOf(sample).length }
    )
    if (made.kind !== "valid") throw new Error(made.reason)
    return runSample(made.rule, sample).scrambled
}
