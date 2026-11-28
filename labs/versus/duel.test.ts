import { describe, expect, it } from "bun:test"
import { alphabet } from "../secret-messages/cipher"
import { telegram } from "../secret-messages/telegram"
import { createDuelChallenge, decodeShareCode, encodeShareCode, evaluateGuess } from "./duel"

describe("Judge vs. Judge duel engine", () => {
    it("rates cipher survival across eras and evaluates manual opponent guesses", () => {
        const caesar = createDuelChallenge("Judge A", [{ kind: "shift", by: 7 }])
        expect(caesar.kind).toBe("valid")
        if (caesar.kind !== "valid") return
        expect(caesar.challenge.eraBroken).toBe(1586)
        expect(caesar.challenge.familyName).toBe("Caesar shift")

        const wrong = evaluateGuess(caesar.challenge, { kind: "shift", by: 3 })
        expect(wrong.exact).toBe(false)
        const right = evaluateGuess(caesar.challenge, { kind: "shift", by: 7 })
        expect(right.exact).toBe(true)
        expect(right.matchPercent).toBe(100)
    })

    it("recognizes Bellaso survival past 1586 and one-time pad survival through all eras", () => {
        const bellaso = createDuelChallenge("Judge B", [
            { kind: "repeating-key", keyword: "LEMON" }
        ])
        expect(bellaso.kind).toBe("valid")
        if (bellaso.kind === "valid") {
            expect(bellaso.challenge.eraBroken).toBe(1863)
            const crack = evaluateGuess(bellaso.challenge, {
                kind: "repeating-key",
                keyword: "LEMON"
            })
            expect(crack.exact).toBe(true)
        }

        const key = Array.from(
            { length: telegram.letters.length },
            (_, i) => alphabet[(i * 7 + 3) % 26]
        ).join("")
        const pad = createDuelChallenge("Judge C", [{ kind: "one-time-pad", key }])
        expect(pad.kind).toBe("valid")
        if (pad.kind === "valid") {
            expect(pad.challenge.eraBroken).toBeNull()
        }
    })

    it("round-trips offline share codes and rejects malformed strings", () => {
        const code = encodeShareCode("Judge A", [{ kind: "repeating-key", keyword: "KEY" }])
        const decoded = decodeShareCode(code)
        expect(decoded.kind).toBe("valid")
        if (decoded.kind === "valid") {
            expect(decoded.challenge.makerName).toBe("Judge A")
            expect(decoded.challenge.eraBroken).toBe(1863)
        }
        expect(decodeShareCode("not-valid!!!").kind).toBe("invalid")
    })
})
