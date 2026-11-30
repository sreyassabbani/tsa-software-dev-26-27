import { expect, test } from "bun:test"
import { crackAutokey } from "./autokey"
import { runCipher } from "./legacy-steps.fixtures"

test("recovers a non-word primer from a different ciphertext", () => {
    const plaintext = (
        "It was the best of times, it was the worst of times, it was the age of wisdom, " +
        "it was the age of foolishness, it was the epoch of belief, it was the epoch of " +
        "incredulity, it was the season of Light, it was the season of Darkness, it was " +
        "the spring of hope, it was the winter of despair, we had everything before us, " +
        "we had nothing before us, we were all going direct to Heaven, we were all going " +
        "direct the other way."
    )
        .replace(/[^a-z]/gi, "")
        .toUpperCase()
    const primer = "QZX"
    const ciphertext = runCipher(plaintext, [{ kind: "autokey", keyword: primer }], "encrypt")
    expect(crackAutokey(ciphertext)).toEqual({ kind: "autokey", primer, plaintext })
})
