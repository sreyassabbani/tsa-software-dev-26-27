/** What the adversary says it did with each step. Plain words, no method names. */
import type { RuleStep } from "./rule"

/** One sentence for undoing a known step, using the version that worked. */
export function undid(step: RuleStep): string {
    const said = "Your instructions said to"
    switch (step.kind) {
        case "reverse":
            return step.unit === "message"
                ? `${said} write it backwards, so I turned it around.`
                : `${said} write each word backwards, so I turned each word around.`
        case "columns":
            return `${said} write it in rows and copy down the columns. I tried each row length, and ${step.columns} worked.`
        case "decoys":
            return `${said} add extra letters. I tried each gap and took out one after every ${step.every}.`
        case "move":
            return step.amount.kind === "position"
                ? `${said} move each letter by its place, so I moved each one back.`
                : `${said} move letters by one amount. I tried each amount.`
        case "replace":
            return `${said} swap letters in a pattern anyone can guess, so I swapped them back.`
        case "several-symbols":
            return "Your numbers ran in alphabet order, with more for common letters. I wrote the same list and turned them back into letters."
    }
}

export const finished = {
    repeats: (period: number) =>
        `Then the same chunks repeated, as if your key started over every ${period} letters. I counted letters at each of those ${period} places.`,
    alike: (period: number) =>
        `No chunks gave your key away, so I tried each key length and counted letters group by group. With ${period} groups the counts looked most like English, so your key starts over every ${period} letters.`,
    scrambledKey: (length: number) =>
        `After a starting word of ${length} letters, your key is the scrambled message itself, which I have. I subtracted it. The starting word still hides the places shown as question marks.`,
    counting:
        "Then I counted how often each letter or symbol appeared and matched them to common English letters.",
    countingMoved:
        "Then I counted letters, allowing for how far each place was moved, until they matched common English.",
    startingKey: (length: number) =>
        `Then I guessed the ${length} letters your key started with. Each letter I read gave me more of the key.`
}
