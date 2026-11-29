import { expect, test } from "bun:test"
import { formatBits, parseBits, type Word4 } from "./code"
import { encodeWord } from "./encode"
import { type Example, exampleMessages, inferQrFromExamples } from "./infer"
import { behaviorOf } from "./readings"
import type { QrRule } from "./rule"
import { check, count, extend, repeat, resend, rule, table, threeChecks } from "./rule.fixtures"

const write = (made: QrRule, message: string): Example => ({
    message,
    sent: formatBits(encodeWord(parseBits(message) as unknown as Word4, made))
})

/** Writes every message the engine asks for, the way a learner following `made` would. */
function learn(made: QrRule) {
    const examples: Example[] = [write(made, exampleMessages[0] as string)]
    for (;;) {
        const result = inferQrFromExamples(examples)
        const settled =
            result.kind === "mismatch" ||
            (result.kind === "readings" &&
                result.readings.length === 1 &&
                behaviorOf(result.readings[0] as QrRule) === behaviorOf(made))
        if (settled || !("next" in result) || !result.next) {
            return { result, asked: examples.length }
        }
        examples.push(write(made, result.next))
    }
}

function expectLearned(made: QrRule, within: number) {
    const { result, asked } = learn(made)
    expect(result.kind).toBe("readings")
    if (result.kind !== "readings") return
    expect(result.readings.map(behaviorOf)).toEqual([behaviorOf(made)])
    expect(asked).toBeLessThanOrEqual(within)
}

test("learns a whole-string pattern from two messages", () => {
    for (const step of [repeat(2), repeat(3), repeat(5), resend(3), resend(2, "backwards")]) {
        expectLearned(extend(step), 2)
    }
    expectLearned(extend(), 2)
})

test("learns odd and even extra bits from six messages", () => {
    expectLearned(extend(check([0, 1, 2, 3])), 6)
    expectLearned(extend(check([0, 1, 2, 3], "even")), 6)
    expectLearned(extend(...threeChecks), 6)
    expectLearned(extend(check([0, 1]), check([2, 3]), check([0, 2]), check([1, 3])), 6)
    expectLearned(extend(check([2]), table()), 6)
})

test("learns extra bits placed before or between the message bits", () => {
    const copies = [0, 1, 2, 3].map((i) => check([i]))
    expectLearned(rule("empty", check([0, 1, 2, 3]), ...copies), 6)
})

test("learns a count written in binary", () => {
    expectLearned(extend(count()), 6)
    expectLearned(extend(count([1, 2])), 6)
})

test("learns any other rule once all 16 messages are written", () => {
    const allOnes = extend(table("1111"))
    const { result, asked } = learn(allOnes)
    expect(result.kind).toBe("readings")
    if (result.kind !== "readings") return
    expect(result.readings.map(behaviorOf)).toEqual([behaviorOf(allOnes)])
    expect(asked).toBe(16)
})

test("never offers a reading that disagrees with what was written", () => {
    // A bit that is 1 when most bits are 1 follows no odd-or-even rule.
    const most = exampleMessages.filter((m) => [...m].filter((b) => b === "1").length >= 3)
    const made = extend(table(...most))
    const examples: Example[] = []
    for (const message of exampleMessages) {
        examples.push(write(made, message))
        const result = inferQrFromExamples(examples)
        if (result.kind !== "readings") continue
        for (const reading of result.readings) {
            for (const example of examples) {
                expect(write(reading, example.message)).toEqual(example)
            }
        }
    }
})

test("learns a rule the friend can't read, so the friend check can show it", () => {
    const { result } = learn(rule("empty", check([0, 1, 2, 3])))
    expect(result.kind).toBe("readings")
})

test("shows several fits side by side and offers the message that tells them apart", () => {
    const examples = exampleMessages.slice(0, 4).map((m) => write(extend(check([0, 1, 3])), m))
    const result = inferQrFromExamples(examples)
    if (result.kind !== "readings") throw new Error(result.reason)
    expect(result.readings.length).toBeGreaterThan(1)
    expect(result.next).toBe("0100")
    for (const reading of result.readings) {
        for (const example of examples) expect(write(reading, example.message)).toEqual(example)
    }
})

test("asks for one more when too little is written", () => {
    expect(inferQrFromExamples([{ message: "1011", sent: "10111" }])).toMatchObject({
        kind: "needs-more",
        next: "0110"
    })
    expect(inferQrFromExamples([])).toMatchObject({ next: "1011" })
})

test("explains versions that can't be one rule", () => {
    const mismatch = (...pairs: [string, string][]) =>
        inferQrFromExamples(pairs.map(([message, sent]) => ({ message, sent })))
    expect(mismatch(["1011", "10111"], ["0110", "011"])).toMatchObject({ kind: "mismatch" })
    expect(mismatch(["1011", "1011x"])).toMatchObject({ kind: "mismatch" })
    expect(mismatch(["1011", ""])).toMatchObject({ kind: "mismatch" })
    expect(mismatch(["1011", "1".repeat(25)])).toMatchObject({ kind: "mismatch" })
    expect(mismatch(["1011", "10111"], ["1011", "10110"])).toMatchObject({ kind: "mismatch" })
})

test("ignores spaces and a message written twice the same way", () => {
    const result = inferQrFromExamples([
        { message: "1011", sent: "1011 1011" },
        { message: "1011", sent: "10111011" },
        { message: "0110", sent: "01100110" }
    ])
    expect(result.kind).toBe("readings")
})
