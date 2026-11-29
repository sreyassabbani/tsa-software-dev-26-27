import { expect, test } from "bun:test"
import { alphabet } from "../cipher"
import { checkFriend } from "./friend"
import { exampleLetterLimit, exampleLimit, inferRules } from "./inference"
import { runRule } from "./interpreter"

test.each([
    ["Hello, world!", "khoor zruog", { kind: "shift", by: 3 }, "KHOORZRUOG"],
    ["AAAB", "BDFI", { kind: "progressive-shift", start: 1, increment: 2 }, "BDFI"],
    ["HELLO", "OLLEH", { kind: "reverse" }, "OLLEH"]
] as const)("infers a program that reproduces %s → %s", (original, scrambled, step, output) => {
    const result = inferRules([{ original, scrambled }])
    if (result.kind !== "inferred") throw new Error(result.reason)

    expect(result.candidate.program.steps).toEqual([step])
    expect(result.candidate.outputs).toEqual([output])
    expect(runRule(result.candidate.program, original)).toEqual({ kind: "applied", output })
})

test("keeps distinct fits ambiguous until another example distinguishes them", () => {
    const first = { original: "AB", scrambled: "BA" }
    const result = inferRules([first])
    if (result.kind !== "ambiguous") throw new Error("Both interpretations fit AB → BA.")
    expect(result.reason).toContain("another example")
    expect(result.candidates.map((candidate) => candidate.program.steps)).toEqual([
        [{ kind: "progressive-shift", start: 1, increment: 24 }],
        [{ kind: "reverse" }]
    ])
    for (const candidate of result.candidates) {
        expect(candidate.outputs).toEqual(["BA"])
        expect(runRule(candidate.program, "AB")).toEqual({ kind: "applied", output: "BA" })
    }

    const resolved = inferRules([first, { original: "AA", scrambled: "AA" }])
    if (resolved.kind !== "inferred") throw new Error(resolved.reason)
    expect(resolved.candidate.program.steps).toEqual([{ kind: "reverse" }])
    expect(resolved.candidate.outputs).toEqual(["BA", "AA"])
})

test("does not count a zero-increment move twice", () => {
    const result = inferRules([{ original: "ABC", scrambled: "BCD" }])
    expect(result).toMatchObject({
        kind: "inferred",
        candidate: { program: { steps: [{ kind: "shift", by: 1 }] } }
    })
})

test("infers only observed substitutions and detects collisions among them", () => {
    const result = inferRules([{ original: "HELLO", scrambled: "AABBA" }])
    if (result.kind !== "inferred") throw new Error(result.reason)

    expect(result.candidate.program.steps).toEqual([
        { kind: "substitution", mapping: "????A??A???B??A???????????" }
    ])
    expect(result.candidate.outputs).toEqual(["AABBA"])
    expect(checkFriend(result.candidate.program, "HELLO")).toMatchObject({
        kind: "collision",
        inputLetters: ["E", "H"],
        outputLetter: "A"
    })
})

test("combines consistent rows across examples and preserves matches for all of them", () => {
    const reverseAlphabet = [...alphabet].reverse().join("")
    const result = inferRules([
        { original: "AABC", scrambled: "ZZYX" },
        { original: alphabet, scrambled: reverseAlphabet }
    ])
    if (result.kind !== "inferred") throw new Error(result.reason)
    expect(result.candidate.program.steps).toEqual([
        { kind: "substitution", mapping: reverseAlphabet }
    ])
    expect(result.candidate.outputs).toEqual(["ZZYX", reverseAlphabet])
    expect(checkFriend(result.candidate.program, "AABC").kind).toBe("reversible")
})

test.each(
    [
        [{ original: "AAAA", scrambled: "ABCF" }],
        [{ original: "ABC", scrambled: "ABCD" }],
        [{ original: "ABC", scrambled: "A*C" }],
        [{ original: "ABC", scrambled: "A0C" }],
        [
            { original: "ABC", scrambled: "BCD" },
            { original: "ABC", scrambled: "CDE" }
        ]
    ].map((examples) => [examples])
)("reports examples outside the bounded grammar %p", (examples) => {
    expect(inferRules(examples).kind).toBe("unsupported")
})

test("rejects malformed, underspecified, and oversized examples", () => {
    const short = { original: "A", scrambled: "B" }
    const valid = { original: "AB", scrambled: "BC" }
    expect(inferRules(null).kind).toBe("invalid")
    expect(inferRules([]).kind).toBe("invalid")
    expect(inferRules([undefined]).kind).toBe("invalid")
    expect(inferRules([{ original: "AB", scrambled: 42 }]).kind).toBe("invalid")
    expect(inferRules([short]).kind).toBe("invalid")
    expect(inferRules(Array.from({ length: exampleLimit + 1 }, () => valid)).kind).toBe("invalid")
    expect(
        inferRules([{ original: "A".repeat(exampleLetterLimit + 1), scrambled: "AB" }]).kind
    ).toBe("invalid")
})
