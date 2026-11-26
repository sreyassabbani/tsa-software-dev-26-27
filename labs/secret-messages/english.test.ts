import { expect, test } from "bun:test"
import { alphabet, letterIndex, wrap } from "./cipher"
import { letterLogFrequency, lettersByFrequency, quadgramScorer } from "./english"

test("uses a normalized letter distribution ranked by frequency", () => {
    expect(
        letterLogFrequency.reduce((total, logFrequency) => total + Math.exp(logFrequency), 0)
    ).toBeCloseTo(1)
    expect(lettersByFrequency.map((index) => alphabet[index]).join("")[0]).toBe("E")
    expect(new Set(lettersByFrequency).size).toBe(26)
})

test("scores mapped ciphertext like the same plaintext scored directly", () => {
    const english = "READINGTHEMESSAGE"
    const rotated = Array.from(english, (letter) => alphabet[wrap(letterIndex(letter) + 3)]).join(
        ""
    )
    const inverse = Array.from(alphabet, (_, index) => wrap(index - 3))
    const direct = quadgramScorer(english)()
    expect(quadgramScorer(rotated)(inverse)).toBe(direct)
    expect(direct).toBeGreaterThan(quadgramScorer(rotated)())
})
