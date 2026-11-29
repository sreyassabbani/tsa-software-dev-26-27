/** Fresh random letters, made at the app's edge because the engine may not make any. */
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
// The largest multiple of 26 a byte can hold; higher bytes would favor early letters.
const fair = 256 - (256 % alphabet.length)

export function cryptoLetters(length: number): string {
    let letters = ""
    while (letters.length < length) {
        for (const byte of crypto.getRandomValues(new Uint8Array(length - letters.length))) {
            if (byte < fair) letters += alphabet[byte % alphabet.length]
        }
    }
    return letters
}
