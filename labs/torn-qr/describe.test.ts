import { expect, test } from "bun:test"
import { describeQrRule } from "./describe"
import { qrDetailQuestions } from "./details"
import { check, count, extend, repeat, resend, rule, table, threeChecks } from "./rule.fixtures"
import { checkOnes } from "./table"

const text = (made: Parameters<typeof describeQrRule>[0]) => describeQrRule(made).join(" ")
const jargon = /parity|hamming|checksum|repetition|codeword|distance/i

test("says which bits an extra bit looks at, counting from 1", () => {
    expect(text(extend(check([0, 1, 3])))).toBe(
        "Send your 4 bits in order. Add one bit that is 1 when bits 1, 2 and 4 hold an odd number of 1s, and 0 if not."
    )
    expect(text(extend(check([0, 1], "even")))).toContain(
        "even number of 1s (no 1s counts as even)"
    )
    expect(text(extend(check([2])))).toContain("a copy of bit 3")
    expect(text(extend(check([2], "even")))).toContain("the opposite of bit 3")
})

test("spells out repeats, counts and any other rule", () => {
    expect(text(extend(repeat(3)))).toContain("3 times in a row")
    expect(text(extend(resend(3)))).toContain("3 times in all")
    expect(text(extend(resend(2, "backwards")))).toContain("once more, backwards")
    expect(text(extend(resend(3, "backwards")))).toContain("2 more times, backwards")
    expect(text(extend(count()))).toContain(
        "as 3 bits in binary (0 is 000, 1 is 001, 2 is 010, 3 is 011 and 4 is 100)"
    )
    expect(text(extend(count([0, 1])))).toContain("(0 is 00, 1 is 01 and 2 is 10)")
    expect(text(extend(table("0000", "0111")))).toContain("is 1 when your message is 0000 or 0111")
    const mostly = checkOnes([0], "odd").concat(["0000"])
    expect(text(extend(table(...mostly)))).toContain("is 0 when your message is 0001")
    expect(text(extend(table()))).toContain("Add a 0.")
    expect(text(rule("empty", check([0])))).toContain("Don’t send your 4 bits first")
    expect(text(extend())).toBe("Send your 4 bits and nothing else.")
})

test("gives one sentence for the start and one for each step", () => {
    expect(describeQrRule(extend(...threeChecks))).toHaveLength(4)
})

test("never names a method, in descriptions or questions", () => {
    const everything = [
        extend(repeat(5)),
        extend(resend(2, "backwards")),
        extend(...threeChecks),
        extend({ kind: "grid-parity" }),
        extend(count())
    ].map(text)
    for (const line of [...everything, ...Object.values(qrDetailQuestions)]) {
        expect(line).not.toMatch(jargon)
    }
})
