/** Test helpers: the old step runner, kept as an independent check on the rule engine. */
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
import { createInventionFromRule, type InventionOptions } from "./invention"
import { type CipherStep, ruleFromSteps } from "./legacy-steps"
import type { Message } from "./message"

/** An invention from steps the test knows are valid. */
export function inventFromSteps(
    message: Message,
    steps: readonly CipherStep[],
    options?: InventionOptions
) {
    return createInventionFromRule(message, ruleFromSteps(steps), options)
}

function transform(letters: string, step: CipherStep, direction: "encrypt" | "decrypt"): string {
    const decrypting = direction === "decrypt"
    if (step.kind === "substitution") {
        let output = ""
        for (const letter of letters) {
            output += decrypting
                ? alphabet[step.mapping.indexOf(letter)]
                : step.mapping[letterIndex(letter)]
        }
        return output
    }
    if (step.kind === "transposition") {
        return decrypting
            ? transposeDecrypt(letters, step.columns)
            : transposeEncrypt(letters, step.columns)
    }
    if (step.kind === "decoys") {
        return decrypting
            ? stripDecoys(letters, step.every)
            : insertDecoys(letters, step.every, step.letters)
    }
    if (step.kind === "homophonic") {
        return decrypting
            ? homophonicDecrypt(letters, step.spread)
            : homophonicEncrypt(letters, step.spread)
    }

    let output = ""
    for (let i = 0; i < letters.length; i++) {
        let shift: number
        switch (step.kind) {
            case "shift":
                shift = step.by
                break
            case "repeating-key":
                shift = letterIndex(step.keyword[i % step.keyword.length] as string)
                break
            case "one-time-pad":
                shift = letterIndex(step.key[i] as string)
                break
            case "autokey": {
                const plaintext = decrypting ? output : letters
                const keyLetter =
                    i < step.keyword.length ? step.keyword[i] : plaintext[i - step.keyword.length]
                shift = letterIndex(keyLetter as string)
                break
            }
        }
        output += alphabet[wrap(letterIndex(letters[i] as string) + (decrypting ? -shift : shift))]
    }
    return output
}

export function runCipher(
    letters: string,
    steps: readonly CipherStep[],
    direction: "encrypt" | "decrypt"
): string {
    const ordered = direction === "decrypt" ? steps.toReversed() : steps
    return ordered.reduce((text, step) => transform(text, step, direction), letters)
}
