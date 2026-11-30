import { describe, expect, it } from "bun:test"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import { cruxFor } from "./crux"
import { arsenal, createMessage, telegram } from "./index"
import type { CipherStep } from "./legacy-steps"
import { inventFromSteps } from "./legacy-steps.fixtures"

function breakInEra(steps: readonly CipherStep[], era: number) {
    const parsed = createMessage(telegram.text)
    if (parsed.kind !== "valid") throw new Error("Expected valid telegram")
    const made = inventFromSteps(parsed.message, steps, { seed: 0 })
    if (made.kind !== "valid") throw new Error(made.reason)
    const attack = arsenal.attack(made.invention, era)
    if (attack.kind !== "broken") throw new Error("Expected break")
    return { ciphertext: made.invention.ciphertext, evidence: attack.evidence }
}

describe("crux beat timelines", () => {
    it("builds a <=8s evidence-driven crux timeline for every attack kind", () => {
        const cases: Array<{ steps: readonly CipherStep[]; era: number }> = [
            { steps: [{ kind: "shift", by: 3 }], era: 1586 },
            { steps: [{ kind: "repeating-key", keyword: "LEMON" }], era: 1863 },
            { steps: [{ kind: "autokey", keyword: "QUEENLY" }], era: 1925 }
        ]

        for (const item of cases) {
            const { ciphertext, evidence } = breakInEra(item.steps, item.era)
            const timeline = cruxFor(ciphertext, evidence)
            expect(timeline.beat).toBe("crux")
            expect(timeline.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.crux)
            expect(timeline.scenes.length).toBe(3)
        }
    })
})

it("keeps method names and unexplained terms out of the failure copy", () => {
    const examples = [
        breakInEra([{ kind: "shift", by: 3 }], 1586).evidence,
        breakInEra([{ kind: "repeating-key", keyword: "LEMON" }], 1863).evidence,
        breakInEra([{ kind: "autokey", keyword: "QUEENLY" }], 1925).evidence,
        { kind: "transposition", columns: 5, plaintext: "HELLO" } as const,
        { kind: "decoys", every: 3, removed: 2, sampleDecoys: "X", plaintext: "HELLO" } as const,
        {
            kind: "captured-instructions",
            era: "1883",
            used: ["I tried each amount."],
            tried: 26,
            plaintext: "HELLO"
        } as const
    ]
    const banned =
        /\b(scytale|primer|decoys?|autokey|vigen[eè]re|kasiski method|substitution|transposition|one.time pad)\b/i
    for (const evidence of examples) {
        const timeline = cruxFor("HELLO", evidence)
        for (const scene of timeline.scenes) {
            expect(scene.caption).not.toMatch(banned)
            if (scene.visual.kind === "title") {
                expect(scene.visual.kicker).not.toMatch(banned)
                expect(scene.visual.text).not.toMatch(banned)
            }
        }
    }
    for (const technique of arsenal.techniques) expect(technique.name).not.toMatch(banned)
})
