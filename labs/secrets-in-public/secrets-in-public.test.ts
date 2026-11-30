import { describe, expect, test } from "bun:test"
import { recognize } from "../../engine/recognition"
import {
    arsenal,
    createInvention,
    createKeyRule,
    cruxFor,
    families,
    firstEra,
    open,
    PARAMS
} from "./index"

describe("Secrets in Public engine", () => {
    test("addition and multiplication agree on a secret yet break immediately by undoing the public step", () => {
        for (const mixing of ["add-clock", "multiply-clock"] as const) {
            const made = createKeyRule({ mixing, clockSize: "large" })
            if (made.kind !== "valid") throw new Error("expected valid rule")
            const inv = createInvention(made.rule)
            expect(inv.transcript.agreed).toBe(true)
            const out = arsenal.attack(inv, firstEra)
            expect(out.kind).toBe("broken")
            if (out.kind !== "broken") return
            expect(out.evidence.recoveredMaya).toBe(PARAMS.large.mayaSecret)
            expect(out.evidence.sharedKey).toBe(inv.transcript.mayaFinal)
        }
    })

    test("modular power on a small clock breaks by trying every exponent", () => {
        const made = createKeyRule({ mixing: "power-clock", clockSize: "small" })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const inv = createInvention(made.rule)
        expect(inv.transcript.agreed).toBe(true)
        const out = arsenal.attack(inv, 1977)
        expect(out.kind).toBe("broken")
        if (out.kind !== "broken") return
        expect(out.evidence.recoveredMaya).toBe(PARAMS.small.mayaSecret)
        expect(out.evidence.sharedKey).toBe(inv.transcript.mayaFinal)
    })

    test("modular power on a larger prime survives and matches Diffie-Hellman", () => {
        const made = createKeyRule({ mixing: "power-clock", clockSize: "large" })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const inv = createInvention(made.rule)
        expect(inv.transcript.agreed).toBe(true)
        expect(arsenal.attack(inv, 2026).kind).toBe("survived")
        expect(recognize(inv, families)).toMatchObject({ family: { id: "power-large" } })
    })

    test("never mentions Diffie-Hellman, GCHQ, or discrete log before the reveal", () => {
        const banned = ["diffie", "hellman", "gchq", "discrete log", "public-key", "modular"]
        const text = JSON.stringify({
            open,
            techniques: arsenal.techniques.map((t) => t.name),
            crux: cruxFor({ recoveredMaya: 4, sharedKey: 5, methodNote: "Tried powers" })
        }).toLowerCase()
        for (const term of banned) expect(text).not.toContain(term)
    })
})
