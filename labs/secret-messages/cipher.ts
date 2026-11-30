export const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
export const alphabetSize = alphabet.length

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

export function wrap(value: number): number {
    return ((value % alphabetSize) + alphabetSize) % alphabetSize
}

export function letterIndex(letter: string): number {
    return letter.charCodeAt(0) - 65
}
