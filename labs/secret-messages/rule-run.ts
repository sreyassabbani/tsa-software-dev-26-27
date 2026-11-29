/** Runs a rule forward, as the learner does, and backward, as the friend does. */
import {
    alphabet,
    insertDecoys,
    letterIndex,
    stripDecoys,
    transposeDecrypt,
    transposeEncrypt,
    wrap
} from "./cipher"
import { homophonicDecrypt, homophonicEncrypt } from "./homophonic"
import type { Message } from "./message"
import { type Amount, type Rule, type RuleStep, writesSymbols } from "./rule"
import { fitShape, mapWords, type Shape, shapeAfterDecoys, wordPlaces } from "./shape"

/** What each of A–Z turns into under a replacement table. */
export function effectiveTable(step: Extract<RuleStep, { kind: "replace" }>): readonly string[] {
    const table = new Map(step.table.map(({ from, to }) => [from, to]))
    return [...alphabet].map((letter) => table.get(letter) ?? letter)
}

function move(input: string, amount: Amount, shape: Shape, undo: boolean): string {
    const places = wordPlaces(shape)
    let output = ""
    for (let i = 0; i < input.length; i++) {
        let by: number
        if (amount.kind === "fixed") {
            by = amount.by
        } else if (amount.kind === "position") {
            by = amount.start + amount.step * (amount.from === "word" ? (places[i] as number) : i)
        } else if (amount.kind === "pad") {
            by = letterIndex(amount.key[i % amount.key.length] as string)
        } else {
            const { keyword, after } = amount
            // The friend has already recovered every earlier letter, so can rebuild the key.
            const plain = undo ? output : input
            const scrambled = undo ? input : output
            const key =
                i < keyword.length || after === "repeat"
                    ? keyword[i % keyword.length]
                    : (after === "message" ? plain : scrambled)[i - keyword.length]
            by = letterIndex(key as string)
        }
        output += alphabet[wrap(letterIndex(input[i] as string) + (undo ? -by : by))]
    }
    return output
}

/** One step on A–Z letters. A step that writes symbols returns them separated by spaces. */
export function applyStep(letters: string, step: RuleStep, shape: Shape): string {
    switch (step.kind) {
        case "replace": {
            const table = effectiveTable(step)
            const out = Array.from(letters, (letter) => table[letterIndex(letter)] as string)
            // Decided by the table, not by this text, so every text splits into symbols the same way.
            return out.join(writesSymbols(step) ? " " : "")
        }
        case "move":
            return move(letters, step.amount, shape, false)
        case "reverse":
            return step.unit === "message"
                ? [...letters].reverse().join("")
                : mapWords(letters, shape, (part) => [...part].reverse().join(""))
        case "columns":
            return transposeEncrypt(letters, step.columns)
        case "decoys":
            return insertDecoys(letters, step.every, step.letters)
        case "several-symbols":
            return homophonicEncrypt(letters, step.spread)
    }
}

/** The shape of the text a step writes. Only extra letters change it. */
export function shapeAfter(shape: Shape, step: RuleStep): Shape {
    return step.kind === "decoys" ? shapeAfterDecoys(shape, step.every) : shape
}

/** Encrypts A–Z letters. `shape` says where the words are. */
export function runRule(rule: Rule, letters: string, shape: Shape): string {
    let text = letters
    let current = fitShape(shape, letters.length)
    for (const step of rule.steps) {
        text = applyStep(text, step, current)
        current = shapeAfter(current, step)
    }
    return text
}

/** Tables with two-digit results need spaces between symbols; single characters don't. */
function spaced(step: RuleStep | undefined): boolean {
    if (step?.kind === "replace") return step.table.some(({ to }) => [...to].length > 1)
    return step?.kind === "several-symbols"
}

/** How the scrambled message is written down. */
export function writeScrambled(rule: Rule, output: string): string {
    return output.includes(" ") && !spaced(rule.steps.at(-1)) ? output.replaceAll(" ", "") : output
}

export function encryptRule(rule: Rule, message: Message): string {
    return writeScrambled(rule, runRule(rule, message.letters, message.shape))
}

/**
 * The friend, who knows the rule and its key. Where one symbol stands for several
 * letters the friend has to guess, and takes the earliest in the alphabet.
 */
export function decryptRule(rule: Rule, scrambled: string, shape: Shape): string {
    const last = rule.steps.at(-1)
    const symbols =
        last?.kind === "replace"
            ? spaced(last)
                ? scrambled.split(" ").filter(Boolean)
                : [...scrambled]
            : undefined
    // Lengths run backwards from the scrambled text; word shapes run forwards from there.
    let length = symbols?.length ?? scrambled.length
    if (last?.kind === "several-symbols") length = scrambled.split(" ").filter(Boolean).length
    for (const step of rule.steps.toReversed()) {
        if (step.kind === "decoys") length -= Math.floor(length / (step.every + 1))
    }
    let current = fitShape(shape, length)
    const shapes = rule.steps.map((step) => {
        const before = current
        current = shapeAfter(current, step)
        return before
    })

    let text = scrambled
    for (let i = rule.steps.length - 1; i >= 0; i--) {
        const step = rule.steps[i] as RuleStep
        switch (step.kind) {
            case "replace": {
                const table = effectiveTable(step)
                const parts = i === rule.steps.length - 1 && symbols ? symbols : [...text]
                text = parts.map((part) => alphabet[table.indexOf(part)] ?? "?").join("")
                break
            }
            case "move":
                text = move(text, step.amount, shapes[i] as Shape, true)
                break
            case "reverse":
                // Reversing twice gives the original, so the friend does the same thing.
                text = applyStep(text, step, shapes[i] as Shape)
                break
            case "columns":
                text = transposeDecrypt(text, step.columns)
                break
            case "decoys":
                text = stripDecoys(text, step.every)
                break
            case "several-symbols":
                text = homophonicDecrypt(text, step.spread)
                break
        }
    }
    return text
}
