import { describe, expect, it } from "bun:test"
import { fixed, keyword, randomKey, replace, rule, symbols } from "../secret-messages/rule.fixtures"
import { telegram } from "../secret-messages/telegram"
import {
    createDuelChallenge,
    type DuelChallenge,
    decodeShareCode,
    encodeShareCode,
    evaluateGuess
} from "./duel"

function challenge(...steps: unknown[]): DuelChallenge {
    const made = createDuelChallenge("Judge A", rule(...steps))
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.challenge
}

/** The guesses of an opponent who has worked out every symbol. */
const solved = ({ symbols: sent }: DuelChallenge) =>
    Object.fromEntries(sent.map((symbol, i) => [symbol, telegram.letters[i] as string]))

describe("Judge vs. Judge duel engine", () => {
    it("rates how long a rule survives across eras", () => {
        expect(challenge(fixed(7))).toMatchObject({ eraBroken: 1586, familyName: "Caesar shift" })
        expect(challenge(keyword("LEMON")).eraBroken).toBe(1863)
        expect(challenge(randomKey).eraBroken).toBeNull()
    })

    it("reads the message from the opponent's letter guesses", () => {
        const sent = challenge(fixed(7))
        const nothing = evaluateGuess(sent, {})
        expect(nothing).toMatchObject({ exact: false, matchPercent: 0 })
        const e = evaluateGuess(sent, { L: "E" })
        expect(e.matchPercent).toBeGreaterThan(0)
        expect(e.plaintext).toContain("·")
        expect(evaluateGuess(sent, solved(sent))).toMatchObject({
            exact: true,
            matchPercent: 100,
            plaintext: telegram.letters
        })
    })

    it("treats a number as one symbol to guess", () => {
        const sent = challenge(symbols)
        expect(sent.symbols).toHaveLength(telegram.letters.length)
        expect(sent.counts.every(({ label }) => /^[0-9]{2}$/.test(label))).toBe(true)
        expect(evaluateGuess(sent, solved(sent)).exact).toBe(true)
    })

    it("round-trips share codes, including marks, and rejects anything else", () => {
        for (const made of [rule(keyword("KEY")), rule(replace({ E: "★" }))]) {
            const decoded = decodeShareCode(encodeShareCode("Judge A", made))
            expect(decoded).toEqual(createDuelChallenge("Judge A", made))
        }
        expect(decodeShareCode("not-valid!!!").kind).toBe("invalid")
        expect(decodeShareCode(btoa('{"m":"x","r":{"steps":[]}}')).kind).toBe("invalid")
    })
})
