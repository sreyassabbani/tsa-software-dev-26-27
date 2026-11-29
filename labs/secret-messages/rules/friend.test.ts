import { expect, test } from "bun:test"
import { alphabet, runCipher } from "../cipher"
import { checkFriend, invertRule, toCipherSteps } from "./friend"
import { runRule } from "./interpreter"
import { createRuleProgram } from "./program"

function validate(steps: unknown) {
    const result = createRuleProgram(steps)
    if (result.kind === "invalid") throw new Error(result.reason)
    return result.program
}

test("proves the inverse on a composition and uses reverse step order", () => {
    const program = validate([
        { kind: "reverse" },
        { kind: "progressive-shift", start: 1, increment: -2 },
        { kind: "shift", by: 3 },
        { kind: "substitution", mapping: "ZYXWVUTSRQPONMLKJIHGFEDCBA" }
    ])
    const text = "Pack my box with five dozen liquor jugs."
    const result = checkFriend(program, text)
    if (result.kind !== "reversible") throw new Error(result.reason)

    expect(result.restored).toBe("PACKMYBOXWITHFIVEDOZENLIQUORJUGS")
    expect(result.output).not.toBe(result.restored)
    expect(runRule(result.undo, result.output)).toEqual({
        kind: "applied",
        output: result.restored
    })
    expect(invertRule(result.undo)).toEqual({ kind: "reversible", undo: program })
})

test("witnesses a complete table's collision even outside the tested message", () => {
    const mapping = `C${alphabet.slice(1)}`
    const program = validate([
        { kind: "shift", by: 1 },
        { kind: "substitution", mapping }
    ])
    expect(checkFriend(program, "XYZ")).toEqual({
        kind: "collision",
        inputLetters: ["A", "C"],
        outputLetter: "C",
        stepIndex: 1,
        reason: "C could have been A or C."
    })
    expect(runRule(program, "Z")).toEqual({ kind: "applied", output: "C" })
    expect(runRule(program, "B")).toEqual({ kind: "applied", output: "C" })
    expect(toCipherSteps(program)).toBeUndefined()
})

test("reports a known collision even when earlier alphabet rows are missing", () => {
    const program = validate([{ kind: "substitution", mapping: `?AA${"?".repeat(23)}` }])
    expect(checkFriend(program, "BCC")).toMatchObject({
        kind: "collision",
        inputLetters: ["B", "C"],
        outputLetter: "A"
    })
})

test("partial mappings may run on an example without proving a global inverse", () => {
    const program = validate([{ kind: "substitution", mapping: `CZ${"?".repeat(24)}` }])
    expect(runRule(program, "ABB")).toEqual({ kind: "applied", output: "CZZ" })
    expect(checkFriend(program, "ABB")).toMatchObject({ kind: "incomplete", letter: "C" })
    expect(toCipherSteps(program)).toBeUndefined()
})

test("adapts only existing lossless steps and matches the workbench execution", () => {
    const program = validate([
        { kind: "shift", by: -2 },
        { kind: "substitution", mapping: "QWERTYUIOPASDFGHJKLZXCVBNM" }
    ])
    const steps = toCipherSteps(program)
    expect(steps).toEqual([
        { kind: "shift", by: 24 },
        { kind: "substitution", mapping: "QWERTYUIOPASDFGHJKLZXCVBNM" }
    ])
    if (!steps) throw new Error("Both steps are supported by the existing interpreter.")
    expect(runRule(program, alphabet)).toEqual({
        kind: "applied",
        output: runCipher(alphabet, steps, "encrypt")
    })
    expect(toCipherSteps(validate([{ kind: "reverse" }]))).toBeUndefined()
    expect(
        toCipherSteps(validate([{ kind: "progressive-shift", start: 1, increment: 1 }]))
    ).toBeUndefined()
})
