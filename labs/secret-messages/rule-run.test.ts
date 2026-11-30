import { describe, expect, test } from "bun:test"
import { createRandom } from "../../engine/random"
import { alphabet } from "./cipher"
import { createInventionFromRule, decrypt } from "./invention"
import { type CipherStep, ruleFromSteps } from "./legacy-steps"
import { inventFromSteps, runCipher } from "./legacy-steps.fixtures"
import {
    backwards,
    climb,
    columns,
    extras,
    fixed,
    keyword,
    randomKey,
    randomLetters,
    replace,
    reversedAlphabet,
    rule,
    symbols,
    wordsBackwards
} from "./rule.fixtures"
import { createRule } from "./rule-create"
import { decryptRule, encryptRule, runRule } from "./rule-run"
import { shapeOf } from "./shape"
import { telegram } from "./telegram"

const run = (text: string, ...steps: unknown[]) =>
    runRule(rule(...steps), text.replaceAll(" ", ""), shapeOf(text))

describe("running a rule", () => {
    test("each step does what its instruction says", () => {
        expect(run("AAAA AA", climb("message"))).toBe("BCDEFG")
        expect(run("AAAA AA", climb("word"))).toBe("BCDEBC")
        expect(run("AAAA AA", climb("word", 0, 2))).toBe("ACEGAC")
        expect(run("AAAAA", keyword("BC"))).toBe("BCBCB")
        expect(run("DEFGH", keyword("B", "message"))).toBe("EHJLN")
        expect(run("BBBBB", keyword("B", "scrambled"))).toBe("CDEFG")
        expect(run("ABC DE", backwards)).toBe("EDCBA")
        expect(run("ABC DE", wordsBackwards)).toBe("CBAED")
        expect(run("ABCDEF", columns(2))).toBe("ACEBDF")
        expect(run("ABCDE", extras(2))).toBe("ABXCDQE")
        expect(run("ABC", replace({ A: "1", B: "2" }))).toBe("1 2 C")
    })

    test("extra letters join the word they follow", () => {
        expect(run("ABC DE", extras(2), wordsBackwards)).toBe("CXBAEQD")
    })

    const steps: CipherStep[] = [
        { kind: "shift", by: 7 },
        { kind: "substitution", mapping: "OKSJQDFYPXENVLHZCWRTMIAUBG" },
        { kind: "repeating-key", keyword: "LEMON" },
        { kind: "autokey", keyword: "QUEENLY" },
        { kind: "transposition", columns: 7 },
        { kind: "decoys", every: 3, letters: "XQ" },
        { kind: "one-time-pad", key: randomLetters(telegram.letters.length, 3) },
        { kind: "homophonic", spread: "balanced" }
    ]

    test.each(steps)("the %o step is the same rule", (step) => {
        const converted = ruleFromSteps([step])
        expect(encryptRule(converted, telegram)).toBe(
            runCipher(telegram.letters, [step], "encrypt")
        )
        // The same data is accepted by the validating constructor.
        expect(createRule(converted, { letters: telegram.letters.length })).toEqual({
            kind: "valid",
            rule: converted
        })
        const made = inventFromSteps(telegram, [step])
        expect(made.kind === "valid" && decrypt(made.invention)).toBe(telegram.letters)
    })

    test("the friend undoes any random stack of reversible steps", () => {
        const choices: unknown[] = [
            fixed(5),
            climb("message", 2, 3),
            climb("word"),
            keyword("LEMON"),
            keyword("KEY", "message"),
            keyword("KEY", "scrambled"),
            backwards,
            wordsBackwards,
            columns(5),
            columns(12),
            reversedAlphabet,
            randomKey
        ]
        const random = createRandom(11)
        for (let trial = 0; trial < 150; trial++) {
            const picked = Array.from({ length: 1 + random.int(3) }, () => random.pick(choices))
            if (random.int(2) === 0) {
                picked.splice(random.int(picked.length + 1), 0, extras(1 + random.int(4)))
            }
            if (random.int(4) === 0) picked.push(symbols)
            // A long pool, so random keys can cover any extra letters.
            const made = createRule(
                { steps: picked },
                { letters: telegram.letters.length, pad: randomLetters(4000, trial) }
            )
            if (made.kind !== "valid") throw new Error(made.reason)
            const scrambled = encryptRule(made.rule, telegram)
            expect(decryptRule(made.rule, scrambled, telegram.shape)).toBe(telegram.letters)
        }
    })

    test("symbol tables are written with spaces only when a symbol needs them", () => {
        const stars = rule(replace({ A: "*" }))
        const numbers = rule(replace({ A: "1", Z: "26" }))
        expect(encryptRule(stars, telegram)).not.toContain(" ")
        expect(encryptRule(numbers, telegram)).toContain(" 26 ")
        for (const made of [stars, numbers]) {
            const scrambled = encryptRule(made, telegram)
            expect(decryptRule(made, scrambled, telegram.shape)).toBe(telegram.letters)
        }
    })

    test("a table that touches few letters still writes and reads symbol by symbol", () => {
        // The telegram has no J, and the probes made of one letter mostly miss both.
        const tables: Record<string, string>[] = [{ J: "12" }, { E: "3" }, { J: "*" }]
        for (const table of tables) {
            const made = rule(replace(table))
            const scrambled = encryptRule(made, telegram)
            expect(decryptRule(made, scrambled, telegram.shape)).toBe(telegram.letters)
            const invention = createInventionFromRule(telegram, made)
            expect(invention).toMatchObject({
                kind: "valid",
                invention: { behavior: { kind: "symbol-alphabet" } }
            })
        }
    })

    test("measures rules by behavior", () => {
        const behaviorOf = (...input: unknown[]) => {
            const made = createInventionFromRule(telegram, rule(...input))
            if (made.kind !== "valid") throw new Error(made.reason)
            return made.invention.behavior
        }
        expect(behaviorOf(climb("message"))).toEqual({
            kind: "periodic",
            period: 26,
            shiftsOnly: true,
            climb: 1
        })
        expect(behaviorOf(climb("word"))).toEqual({ kind: "aperiodic" })
        expect(behaviorOf(keyword("KEY", "scrambled"))).toEqual({ kind: "aperiodic" })
        expect(behaviorOf(backwards)).toEqual({ kind: "transposition" })
        expect(behaviorOf(columns(4))).toEqual({ kind: "transposition", columns: 4 })
        expect(behaviorOf(reversedAlphabet)).toMatchObject({ kind: "single-alphabet" })
        const digits = Object.fromEntries([...alphabet].map((letter, i) => [letter, String(i)]))
        expect(behaviorOf(replace(digits))).toEqual({ kind: "symbol-alphabet" })
    })

    test("a random key can't be used twice, or stretched over a longer message", () => {
        const first = createInventionFromRule(telegram, rule(randomKey))
        if (first.kind !== "valid") throw new Error(first.reason)
        expect(
            createInventionFromRule(telegram, rule(randomKey), {
                usedPadKeys: first.usedPadKeys
            }).kind
        ).toBe("invalid")
        const short = createRule({ steps: [randomKey] }, { letters: 10, pad: "ABCDEFGHIJ" })
        if (short.kind !== "valid") throw new Error(short.reason)
        expect(createInventionFromRule(telegram, short.rule).kind).toBe("invalid")
    })
})
