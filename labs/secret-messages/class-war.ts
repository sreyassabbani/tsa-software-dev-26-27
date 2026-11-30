import { arsenal } from "./arsenal"
import { createInventionFromRule } from "./invention"
import type { Rule } from "./rule"
import { telegram } from "./telegram"

export type CipherWarEntry = {
    readonly id: string
    readonly name: string
    readonly rule: Rule
}

export type CipherWarResult = {
    readonly id: string
    readonly name: string
    readonly brokenIn?: number
    readonly brokenBy?: string
    readonly survivedEveryEra: boolean
}

const eras = [873, 1863, 1883, 1925, 3000] as const

/** Runs each submitted cipher rule across historical eras and ranks longest survival first. */
export function runCipherWar(
    entries: readonly CipherWarEntry[],
    seed = 2026
): readonly CipherWarResult[] {
    const results: CipherWarResult[] = []
    for (const entry of entries) {
        const made = createInventionFromRule(telegram, entry.rule, { seed })
        if (made.kind !== "valid") continue
        let brokenIn: number | undefined
        let brokenBy: string | undefined
        for (const era of eras) {
            const out = arsenal.attack(made.invention, era)
            if (out.kind === "broken") {
                brokenIn = out.technique.year
                brokenBy = out.technique.name
                break
            }
        }
        results.push({
            id: entry.id,
            name: entry.name,
            brokenIn,
            brokenBy,
            survivedEveryEra: brokenIn === undefined
        })
    }
    return results.sort((a, b) => {
        const aRank = a.brokenIn ?? Number.POSITIVE_INFINITY
        const bRank = b.brokenIn ?? Number.POSITIVE_INFINITY
        return bRank - aRank || a.name.localeCompare(b.name)
    })
}
