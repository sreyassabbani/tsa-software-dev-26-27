import { expect, test } from "bun:test"
import { createInvention } from "./invention"
import { createQrRule } from "./rule-create"
import { runSmudge, sampleMessage } from "./smudge"
import { findSmudge } from "./smudge-search"

function invention(groups: readonly (readonly number[])[]) {
    const rule = createQrRule({
        starts: "message",
        steps: groups.map((covers) => ({ kind: "check-bit", when: "odd", covers }))
    })
    if (rule.kind !== "valid") throw new Error(rule.reason)
    const made = createInvention(rule.rule)
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.invention
}

test("a noticed one-square flip earns a new demonstration of an undetected two-square flip", () => {
    const code = invention([[0, 1, 2, 3]])
    const result = findSmudge(code, [{ message: sampleMessage, spots: [4] }])
    if (result.kind !== "broken") throw new Error("expected a failure")
    expect(result.contrast).toBe("different-result")
    expect(result.scope).toBe("one-square-broke")
    expect(result.example.spots).toHaveLength(2)
    expect(runSmudge(code, result.example).outcome).toBe("missed")
})

test("a different position beats a repeated mistake on the same square", () => {
    const code = invention([])
    const first = findSmudge(code, [])
    if (first.kind !== "broken") throw new Error("expected a failure")
    const next = findSmudge(code, [first.example])
    if (next.kind !== "broken") throw new Error("expected another failure")
    expect(next.contrast).toBe("different-squares")
    expect(next.example.spots).toHaveLength(1)
    expect(next.example.spots).not.toEqual(first.example.spots)
})

test("only reports every single flip held if no single flip broke", () => {
    const code = invention([
        [0, 1, 2],
        [0, 1, 3],
        [0, 2, 3]
    ])
    const result = findSmudge(code, [{ message: sampleMessage, spots: [4] }])
    if (result.kind !== "broken") throw new Error("expected a two-square failure")
    expect(result.scope).toBe("one-square-held")
    expect(result.example.spots).toHaveLength(2)
    expect(result.contrast).toBeUndefined()
})
