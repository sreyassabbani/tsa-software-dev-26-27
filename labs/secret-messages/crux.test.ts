import { describe, expect, it } from "bun:test"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import { cruxFor } from "./crux"
import { arsenal, type CipherStep, createInvention, createMessage, telegram } from "./index"

function breakInEra(steps: readonly CipherStep[], era: number) {
    const parsed = createMessage(telegram.text)
    if (parsed.kind !== "valid") throw new Error("Expected valid telegram")
    const made = createInvention(parsed.message, steps, { seed: 0 })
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
