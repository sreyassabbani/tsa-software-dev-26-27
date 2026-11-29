/** The friend's instructions, written by the engine from the rule itself. No method names. */
import { alphabet } from "./cipher"
import { homophonicSymbolCount } from "./homophonic"
import type { Amount, Rule, RuleStep } from "./rule"

const scale = "A moves 0 places, B moves 1, and so on up to Z"
const places = (n: number) => (n === 1 ? "1 place" : `${n} places`)

function ordinal(n: number): string {
    const tail = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10]
    return `${n}${tail ?? "th"}`
}

function list(items: readonly string[]): string {
    if (items.length < 2) return items.join("")
    return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}

function describeClimb({ from, start, step }: Extract<Amount, { kind: "position" }>): string {
    // Say "back" when both numbers are shorter that way round.
    const back = step > 13 && (start === 0 || start > 13)
    const [first, more] = back ? [(26 - start) % 26, 26 - step] : [start, step]
    const direction = back ? "back" : "forward"
    const where = from === "message" ? "the message" : "its word"
    const of = from === "message" ? "" : " of every word"
    if (first === 1 && more === 1) {
        return `Move each letter ${direction} by its place in ${where}: the 1st letter${of} by 1, the 2nd by 2, and so on.`
    }
    const second = (first + more) % 26
    return `Move each letter ${direction} by an amount set by its place in ${where}: the ${ordinal(1)} letter${of} by ${first}, the ${ordinal(2)} by ${second}, adding ${more} each time and starting over after 25.`
}

function describeAmount(amount: Amount): string {
    switch (amount.kind) {
        case "fixed":
            if (amount.by === 0) return "Leave every letter as it is."
            return amount.by <= 13
                ? `Move each letter ${places(amount.by)} forward in the alphabet, going from Z back to A.`
                : `Move each letter ${places(26 - amount.by)} back in the alphabet, going from A round to Z.`
        case "position":
            return describeClimb(amount)
        case "keyword": {
            const { keyword } = amount
            const next = {
                repeat: "writing the word again and again",
                message: "followed by the letters you started this step with",
                scrambled: "followed by the new letters you have already written in this step"
            }[amount.after]
            return `Move each letter forward by the matching letter of ${keyword}, ${next} (${scale}).`
        }
        case "pad":
            return `Move each letter forward by the matching letter of your list of random letters, which you both keep (${scale}).`
    }
}

function describeStep(step: RuleStep): string {
    switch (step.kind) {
        case "replace": {
            if (step.table.length === 0) return "Leave every letter as it is."
            const changes = list(step.table.map(({ from, to }) => `${from} becomes ${to}`))
            const rest =
                step.table.length < alphabet.length ? ", and other letters stay as they are" : ""
            return `Change letters like this: ${changes}${rest}.`
        }
        case "move":
            return describeAmount(step.amount)
        case "reverse":
            return step.unit === "message"
                ? "Write all the letters backwards, starting with the last one."
                : "Write each word backwards, keeping the words in their order."
        case "columns":
            return `Write the letters in rows of ${step.columns}, then copy them down one column at a time, left to right.`
        case "decoys": {
            const after = step.every === 1 ? "every letter" : `every ${step.every} letters`
            const which =
                step.letters.length === 1
                    ? `the letter ${step.letters}`
                    : `a letter taken in turn from ${list([...step.letters])}`
            return `After ${after}, add ${which}.`
        }
        case "several-symbols":
            return `Change each letter to a number from the list of ${homophonicSymbolCount(step.spread)} you both keep, taking turns when a letter has more than one.`
    }
}

/** One plain sentence for each step, in order. */
export function describeRule(rule: Rule): readonly string[] {
    return rule.steps.map(describeStep)
}
