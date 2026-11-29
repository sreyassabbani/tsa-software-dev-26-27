import { type HomophonicSpread, homophonicDecrypt, homophonicEncrypt } from "./homophonic"

export const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
export const alphabetSize = alphabet.length

export type CipherStep =
    | { readonly kind: "shift"; readonly by: number }
    | { readonly kind: "substitution"; readonly mapping: string }
    | { readonly kind: "repeating-key"; readonly keyword: string }
    | { readonly kind: "autokey"; readonly keyword: string }
    | { readonly kind: "transposition"; readonly columns: number }
    | { readonly kind: "decoys"; readonly every: number; readonly letters: string }
    | { readonly kind: "homophonic"; readonly spread: HomophonicSpread }
    | { readonly kind: "one-time-pad"; readonly key: string }

/** Writes letters row-by-row across `columns` and reads column-by-column. */
export function transposeEncrypt(letters: string, columns: number): string {
    if (letters.length === 0) return ""
    const rows = Math.ceil(letters.length / columns)
    let output = ""
    for (let col = 0; col < columns; col++) {
        for (let row = 0; row < rows; row++) {
            const idx = row * columns + col
            if (idx < letters.length) {
                output += letters[idx]
            }
        }
    }
    return output
}

export function transposeDecrypt(ciphertext: string, columns: number): string {
    const n = ciphertext.length
    if (n === 0) return ""
    const rows = Math.ceil(n / columns)
    const remainder = n % columns
    const grid = new Array<string>(n)
    let cursor = 0

    for (let col = 0; col < columns; col++) {
        const colLen = remainder === 0 || col < remainder ? rows : rows - 1
        for (let row = 0; row < colLen; row++) {
            grid[row * columns + col] = ciphertext[cursor++] as string
        }
    }

    return grid.join("")
}

/** Inserts one character from `decoys` after every `every` message letters. */
export function insertDecoys(letters: string, every: number, decoys: string): string {
    let output = ""
    let count = 0
    for (let i = 0; i < letters.length; i++) {
        output += letters[i]
        if ((i + 1) % every === 0) {
            output += decoys[count++ % decoys.length]
        }
    }
    return output
}

export function stripDecoys(ciphertext: string, every: number): string {
    let output = ""
    const stride = every + 1
    for (let i = 0; i < ciphertext.length; i++) {
        if ((i + 1) % stride !== 0) {
            output += ciphertext[i]
        }
    }
    return output
}

type StepResult =
    | { readonly kind: "valid"; readonly step: CipherStep }
    | { readonly kind: "invalid"; readonly reason: string }

export function wrap(value: number): number {
    return ((value % alphabetSize) + alphabetSize) % alphabetSize
}

export function letterIndex(letter: string): number {
    return letter.charCodeAt(0) - 65
}

export function validateStep(step: CipherStep, length: number): StepResult {
    if (typeof step !== "object" || step === null) {
        return { kind: "invalid", reason: "A cipher step needs a kind and its settings." }
    }
    switch (step.kind) {
        case "shift":
            return Number.isSafeInteger(step.by)
                ? { kind: "valid", step: { kind: "shift", by: wrap(step.by) } }
                : {
                      kind: "invalid",
                      reason: "The shift must be a whole number in the safe integer range."
                  }
        case "substitution": {
            if (
                typeof step.mapping !== "string" ||
                !/^[A-Za-z]{26}$/.test(step.mapping) ||
                new Set(step.mapping.toUpperCase()).size !== alphabetSize
            ) {
                return {
                    kind: "invalid",
                    reason: "The mapping must contain each letter A–Z exactly once."
                }
            }
            return {
                kind: "valid",
                step: { kind: "substitution", mapping: step.mapping.toUpperCase() }
            }
        }
        case "repeating-key":
        case "autokey":
            return typeof step.keyword === "string" && /^[A-Za-z]+$/.test(step.keyword)
                ? { kind: "valid", step: { kind: step.kind, keyword: step.keyword.toUpperCase() } }
                : { kind: "invalid", reason: "The keyword must contain one or more letters A–Z." }
        case "one-time-pad":
            return typeof step.key === "string" &&
                /^[A-Za-z]+$/.test(step.key) &&
                step.key.length === length
                ? { kind: "valid", step: { kind: "one-time-pad", key: step.key.toUpperCase() } }
                : { kind: "invalid", reason: `The pad needs exactly ${length} letters A–Z.` }
        case "transposition":
            return Number.isSafeInteger(step.columns) && step.columns >= 2 && step.columns <= 12
                ? { kind: "valid", step: { kind: "transposition", columns: step.columns } }
                : { kind: "invalid", reason: "Column count must be a whole number from 2 to 12." }
        case "decoys":
            return Number.isSafeInteger(step.every) &&
                step.every >= 2 &&
                step.every <= 8 &&
                typeof step.letters === "string" &&
                /^[A-Za-z]{1,6}$/.test(step.letters)
                ? {
                      kind: "valid",
                      step: {
                          kind: "decoys",
                          every: step.every,
                          letters: step.letters.toUpperCase()
                      }
                  }
                : {
                      kind: "invalid",
                      reason: "Decoys need a spacing from 2 to 8 and 1 to 6 letters A–Z."
                  }
        case "homophonic":
            return step.spread === "light" || step.spread === "balanced"
                ? { kind: "valid", step: { kind: "homophonic", spread: step.spread } }
                : { kind: "invalid", reason: "Choose light or balanced symbol spread." }
        default:
            return { kind: "invalid", reason: "This cipher step is unknown." }
    }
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
                // Each step extends its primer with its own plaintext. Decryption has
                // already recovered that earlier letter when it is needed as a shift.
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
