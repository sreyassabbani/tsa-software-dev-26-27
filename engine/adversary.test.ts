import { describe, expect, test } from "bun:test"
import { createArsenal, type Technique } from "./adversary"

// A toy subject: a lock with a strength. Each technique beats locks below a threshold.
type Lock = { readonly strength: number }
const technique = (id: string, year: number, beats: number): Technique<Lock, string> => ({
    id,
    name: id,
    by: "someone",
    year,
    attempt: (lock) =>
        lock.strength < beats
            ? { kind: "broke", evidence: `${id} beat ${lock.strength}` }
            : { kind: "held" }
})

const arsenal = createArsenal([
    technique("kasiski", 1863, 5),
    technique("counting", 850, 2),
    technique("computers", 1940, 9)
])

describe("createArsenal", () => {
    test("orders techniques oldest first", () => {
        expect(arsenal.techniques.map((t) => t.id)).toEqual(["counting", "kasiski", "computers"])
    })

    test("only knows what existed in an era", () => {
        expect(arsenal.knownAt(1586).map((t) => t.id)).toEqual(["counting"])
        expect(arsenal.knownAt(1863).map((t) => t.id)).toEqual(["counting", "kasiski"])
        expect(arsenal.nextAfter(1586)?.id).toBe("kasiski")
        expect(arsenal.nextAfter(2000)).toBeUndefined()
    })

    test("rejects empty arsenals, duplicate ids and missing years", () => {
        expect(() => createArsenal([])).toThrow(RangeError)
        expect(() => createArsenal([technique("a", 1, 1), technique("a", 2, 1)])).toThrow(
            RangeError
        )
        expect(() => createArsenal([technique("a", Number.NaN, 1)])).toThrow(RangeError)
    })
})

describe("attack", () => {
    test("the oldest technique that works breaks the invention", () => {
        const outcome = arsenal.attack({ strength: 1 }, 2000)
        expect(outcome.kind).toBe("broken")
        if (outcome.kind === "broken") {
            expect(outcome.technique.id).toBe("counting")
            expect(outcome.evidence).toBe("counting beat 1")
            expect(outcome.tried.map((t) => t.id)).toEqual(["counting"])
        }
    })

    test("an invention can survive its era and still face the next threat", () => {
        const outcome = arsenal.attack({ strength: 3 }, 1586)
        expect(outcome).toMatchObject({ kind: "survived" })
        if (outcome.kind === "survived") {
            expect(outcome.tried.map((t) => t.id)).toEqual(["counting"])
            expect(outcome.nextThreat?.id).toBe("kasiski")
        }
        // The same invention, three centuries later.
        expect(arsenal.attack({ strength: 3 }, 1863)).toMatchObject({
            kind: "broken",
            technique: { id: "kasiski" }
        })
    })

    test("an invention that beats every technique survives with nothing left to fear", () => {
        expect(arsenal.attack({ strength: 100 }, 3000)).toMatchObject({
            kind: "survived",
            nextThreat: undefined
        })
    })
})
