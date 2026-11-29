/** How a rule's input and output are written on screen. */
import type { Rule } from "@/labs/secret-messages"

/** Re-inserts spaces and punctuation so scrambled letters read in the message's shape. */
export function inLayout(text: string, letters: string): string {
    let index = 0
    return text.replace(/[a-zA-Z]/g, () => letters[index++] ?? "")
}

/** Keeps symbol runs, groups text whose length changed, or keeps the punctuation. */
export function formatScrambled(text: string, scrambled: string): string {
    if (scrambled.includes(" ")) return scrambled
    const letterCount = text.replace(/[^a-zA-Z]/g, "").length
    // Numbers and marks have no word shape to borrow.
    if (scrambled.length !== letterCount || !/^[A-Z]*$/.test(scrambled)) {
        return scrambled.replace(/(.{5})/g, "$1 ").trimEnd()
    }
    return inLayout(text, scrambled)
}

/** One entry for each thing written: a letter, or a whole number or mark. */
export function symbolsOf(scrambled: string): readonly string[] {
    return scrambled.includes(" ") ? scrambled.split(" ").filter(Boolean) : [...scrambled]
}

/** What the screen calls the things counted in a scrambled message. */
export function countText(scrambled: string): string {
    const count = symbolsOf(scrambled).length
    return `${count} ${scrambled.includes(" ") ? "symbols" : "characters"} in all`
}

export const usesRandomLetters = (rule: Rule) =>
    rule.steps.some((step) => step.kind === "move" && step.amount.kind === "pad")
