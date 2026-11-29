import { describe, expect, test } from "bun:test"
import { recognize } from "../../engine/recognition"
import { arsenal } from "./arsenal"
import { kerckhoffs } from "./history"
import { families, firstEra } from "./index"
import { createInventionFromRule } from "./invention"
import {
    backwards,
    climb,
    columns,
    extras,
    fixed,
    keyword,
    randomKey,
    replace,
    reversedAlphabet,
    rule,
    symbols,
    wordsBackwards
} from "./rule.fixtures"
import { telegram } from "./telegram"

function invent(...steps: unknown[]) {
    const made = createInventionFromRule(telegram, rule(...steps))
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.invention
}

const noSecret = "Your instructions had no secret in them."

describe("captured instructions, 1883", () => {
    test.each([
        ["backwards", [backwards]],
        ["a steady climb", [climb("message")]],
        ["a climb in each word", [climb("word")]],
        ["a reversed alphabet, then backwards", [reversedAlphabet, backwards]],
        ["a climb, then each word backwards", [climb("word", 3, 5), wordsBackwards]]
    ])("%s holds before 1883 and falls then", (_, steps) => {
        const subject = invent(...steps)
        expect(arsenal.attack(subject, 1882).kind).toBe("survived")
        expect(arsenal.attack(subject, 1883)).toMatchObject({
            kind: "broken",
            technique: { ...kerckhoffs, id: "captured-instructions" },
            evidence: { used: [noSecret], tried: 1, plaintext: telegram.letters }
        })
    })

    test.each([
        ["an amount and an order", [fixed(7), backwards], 25, ["25 possible amounts"]],
        ["two small secrets", [fixed(7), columns(5), wordsBackwards], 275, ["25", "row lengths"]],
        ["a shifted alphabet", [replace(shifted(4)), backwards], 25, ["25 possible amounts"]],
        [
            "extra letters",
            [climb("word"), extras(4)],
            8,
            ["possible gaps between your extra letters"]
        ]
    ])("tries every value of %s", (_, steps, tried, mentions) => {
        const subject = invent(...steps)
        expect(arsenal.attack(subject, 1882).kind).toBe("survived")
        const result = arsenal.attack(subject, 1883)
        expect(result).toMatchObject({
            kind: "broken",
            evidence: { tried, plaintext: telegram.letters }
        })
        if (result.kind === "broken" && result.evidence.kind === "captured-instructions") {
            for (const words of mentions) expect(result.evidence.used.join(" ")).toContain(words)
        }
    })

    test.each([
        ["a word then the message", [keyword("KEY", "message"), backwards]],
        ["a word then the scrambled letters", [keyword("KEY", "scrambled")]],
        ["a random key", [randomKey]]
    ])("%s keeps its secret", (_, steps) => {
        const result = arsenal.attack(invent(...steps), 1883)
        if (result.kind === "broken") {
            expect(result.technique.id).not.toBe("captured-instructions")
        } else {
            expect(result.tried.map(({ id }) => id)).toContain("captured-instructions")
        }
    })

    test("numbers whose list follows the alphabet are written out again", () => {
        const subject = invent(symbols)
        expect(arsenal.attack(subject, 1882).kind).toBe("survived")
        expect(arsenal.attack(subject, 1883)).toMatchObject({
            kind: "broken",
            technique: { id: "captured-instructions" },
            evidence: { tried: 1, plaintext: telegram.letters }
        })
    })

    test("numbers standing for letters still fall to counting", () => {
        const subject = invent(replace(Object.fromEntries(letters.map((l, i) => [l, `${i}`]))))
        const result = arsenal.attack(subject, firstEra)
        expect(result).toMatchObject({
            kind: "broken",
            technique: { id: "letter-counting" },
            evidence: { plaintext: telegram.letters }
        })
        if (result.kind === "broken" && result.evidence.kind === "letter-counting") {
            expect(subject.ciphertext.split(" ")).toContain(result.evidence.frequency.symbol)
        }
        expect(recognize(subject, families)).toMatchObject({ family: { id: "substitution" } })
    })

    test("recognition stays with behavior for rules from words", () => {
        const found = (...steps: unknown[]) => {
            const result = recognize(invent(...steps), families)
            return result.kind === "recognized" ? result.family.id : "unknown"
        }
        expect(found(climb("message"))).toBe("trithemius")
        expect(found(keyword("ABCDEFGHIJKLMNOPQRSTUVWXYZ"))).toBe("trithemius")
        expect(found(climb("message", 1, 3))).toBe("bellaso")
        expect(found(climb("word"))).toBe("unknown")
        expect(found(backwards)).toBe("unknown")
        expect(found(columns(6))).toBe("transposition")
        expect(found(reversedAlphabet)).toBe("substitution")
    })
})

const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]

function shifted(by: number) {
    return Object.fromEntries(
        letters.map((letter, i) => [letter, letters[(i + by) % 26] as string])
    )
}
