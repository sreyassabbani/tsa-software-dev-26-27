import { expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { recognize } from "../../engine/recognition"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import {
    arsenal,
    type CipherStep,
    createInvention,
    decrypt,
    families,
    firstEra,
    homophonicSymbolCount,
    measure,
    telegram
} from "./index"
import { revealFor, revealSpecs } from "./reveal"

function invent(...steps: CipherStep[]) {
    const result = createInvention(telegram, steps)
    if (result.kind !== "valid") {
        throw new Error(result.reason)
    }
    return result.invention
}

test.each([2, 4, 7, 12])("transposition with %i columns round-trips", (columns) => {
    const made = invent({ kind: "transposition", columns })
    expect(decrypt(made)).toBe(telegram.letters)
    expect(made.ciphertext).not.toBe(telegram.letters)
})

test.each([
    { every: 2, letters: "X" },
    { every: 3, letters: "XQZ" },
    { every: 8, letters: "QJ" }
])("decoys ($every, $letters) insert dummies and round-trip cleanly", ({ every, letters }) => {
    const made = invent({ kind: "decoys", every, letters })
    expect(made.ciphertext.length).toBe(
        telegram.letters.length + Math.floor(telegram.letters.length / every)
    )
    expect(decrypt(made)).toBe(telegram.letters)
})

test.each(["light", "balanced"] as const)("homophonic (%s) round-trips cleanly", (spread) => {
    const made = invent({ kind: "homophonic", spread })
    expect(made.ciphertext.split(" ")).toHaveLength(telegram.letters.length)
    expect(decrypt(made)).toBe(telegram.letters)
})

test("validates bounds and ordering for transposition, decoys, and homophonic", () => {
    expect(createInvention(telegram, [{ kind: "transposition", columns: 1 }]).kind).toBe("invalid")
    expect(createInvention(telegram, [{ kind: "transposition", columns: 13 }]).kind).toBe("invalid")
    expect(createInvention(telegram, [{ kind: "decoys", every: 1, letters: "X" }]).kind).toBe(
        "invalid"
    )
    expect(createInvention(telegram, [{ kind: "decoys", every: 9, letters: "X" }]).kind).toBe(
        "invalid"
    )
    expect(createInvention(telegram, [{ kind: "decoys", every: 3, letters: "12" }]).kind).toBe(
        "invalid"
    )
    const afterHomophonic = createInvention(telegram, [
        { kind: "homophonic", spread: "balanced" },
        { kind: "shift", by: 3 }
    ])
    expect(afterHomophonic.kind).toBe("invalid")
})

test("recognizes transposition, decoys, and stacked homophonic by behavior", () => {
    const transposition = invent({ kind: "transposition", columns: 5 })
    expect(transposition.behavior).toEqual({ kind: "transposition", columns: 5 })
    expect(recognize(transposition, families)).toMatchObject({ family: { id: "transposition" } })

    const homophonic = invent({ kind: "homophonic", spread: "light" })
    expect(homophonic.behavior).toEqual({
        kind: "homophonic",
        symbolCount: homophonicSymbolCount("light")
    })
    expect(recognize(homophonic, families)).toMatchObject({ family: { id: "homophonic" } })

    const shiftedHomophonic = invent(
        { kind: "shift", by: 5 },
        { kind: "homophonic", spread: "balanced" }
    )
    expect(shiftedHomophonic.behavior).toEqual({
        kind: "homophonic",
        symbolCount: homophonicSymbolCount("balanced")
    })
    expect(recognize(shiftedHomophonic, families)).toMatchObject({ family: { id: "homophonic" } })
    expect(measure(shiftedHomophonic)).toMatchObject([
        { id: "message-length", value: 355 },
        { id: "symbols", value: 53 }
    ])

    const decoys = invent({ kind: "shift", by: 3 }, { kind: "decoys", every: 3, letters: "XQ" })
    expect(decoys.behavior).toMatchObject({
        kind: "decoys",
        decoyCount: Math.floor(355 / 3),
        singleAlphabet: true
    })
})

test("cracks columnar transposition and decoy ciphers in 1586 while balanced homophonic holds", () => {
    const transposed = invent({ kind: "transposition", columns: 6 })
    expect(arsenal.attack(transposed, firstEra)).toMatchObject({
        kind: "broken",
        technique: { id: "transposition" },
        evidence: { kind: "transposition", columns: 6, plaintext: telegram.letters }
    })

    const rawDecoys = invent({ kind: "decoys", every: 3, letters: "X" })
    expect(arsenal.attack(rawDecoys, firstEra)).toMatchObject({
        kind: "broken",
        technique: { id: "decoys" },
        evidence: { kind: "decoys", every: 3, plaintext: telegram.letters }
    })

    const shiftedDecoys = invent(
        { kind: "shift", by: 4 },
        { kind: "decoys", every: 3, letters: "XQ" }
    )
    expect(arsenal.attack(shiftedDecoys, firstEra)).toMatchObject({
        kind: "broken",
        technique: { id: "decoys" },
        evidence: {
            kind: "decoys",
            every: 3,
            removed: Math.floor(355 / 3),
            plaintext: telegram.letters
        }
    })

    const balancedHomophonic = invent({ kind: "homophonic", spread: "balanced" })
    expect(arsenal.attack(balancedHomophonic, firstEra)).toMatchObject({
        kind: "survived",
        nextThreat: { id: "kasiski", year: 1863 }
    })
})

test("provides archival <=75s reveal timelines on disk for transposition and homophonic", () => {
    const root = resolve(import.meta.dirname, "../..")
    for (const familyId of ["transposition", "homophonic"] as const) {
        const timeline = revealFor(familyId, ["Test step"])
        expect(timeline.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.reveal)
        const filePath = resolve(root, "public", revealSpecs[familyId].imageSrc.slice(1))
        expect(existsSync(filePath)).toBe(true)
    }
})
