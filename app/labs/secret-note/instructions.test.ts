import { expect, test } from "bun:test"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { capturedInstructions, keepsSecret } from "./instructions"
import { message } from "./writing"

const rule = (steps: unknown[]): Rule => {
    const made = createRule({ steps }, { letters: message.letters.length })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}

test("a secret the attack has to guess is never shown", () => {
    const [line] = capturedInstructions(
        rule([{ kind: "move", amount: { kind: "keyword", keyword: "LEMON", after: "repeat" } }])
    )
    expect(line).not.toContain("LEMON")
    expect(line).toContain("?")
    expect(
        capturedInstructions(rule([{ kind: "move", amount: { kind: "fixed", by: 3 } }]))[0]
    ).not.toContain("3")
    expect(capturedInstructions(rule([{ kind: "columns", columns: 5 }]))[0]).not.toContain("5")
})

test("steps with nothing to guess are shown whole", () => {
    const backwards = rule([{ kind: "reverse", unit: "message" }])
    const [step] = backwards.steps
    expect(step && keepsSecret(step)).toBe(false)
    expect(capturedInstructions(backwards)[0]).toContain("backwards")
})
