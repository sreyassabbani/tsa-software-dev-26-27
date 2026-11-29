import { describe, expect, it } from "bun:test"
import { knownRules } from "@/labs/fair-elections"
import { chosenRule, startInvent, withResult, withText } from "./invent"
import { resume } from "./resume"
import { restoreInvent, saveInvent } from "./saved"

const read = withResult(withText(startInvent, "whoever is ranked last the least"), {
    kind: "readings",
    readings: [knownRules.irv, knownRules.coombs]
})
if (read.words.kind !== "readings") throw new Error("expected readings")
const picked = { ...read, words: { ...read.words, picked: 1 } }
// What really comes back from storage: plain JSON.
const stored = () => JSON.parse(JSON.stringify(saveInvent(picked)))

describe("saved Fair Elections work", () => {
    it("restores the sentence, both readings and the pick", () => {
        const back = restoreInvent(stored())
        expect(back?.text).toBe(picked.text)
        expect(back && chosenRule(back)).toEqual(knownRules.coombs)
    })

    it("restores half-built steps as they were", () => {
        const draft = { parts: [{ kind: "points", points: ["3", ""] }], tieBreak: "" } as const
        const steps = { ...startInvent, way: "steps", draft } as const
        expect(restoreInvent(saveInvent(steps))?.draft).toEqual(draft)
    })

    it("drops old named-rule saves and tampered ones", () => {
        expect(restoreInvent(undefined)).toBeUndefined()
        expect(restoreInvent({ kind: "plurality" })).toBeUndefined()
        expect(restoreInvent({ ...stored(), readings: [{ kind: "irv" }] })).toBeUndefined()
        expect(restoreInvent({ ...stored(), draft: { parts: [{}], tieBreak: "" } })).toBeUndefined()
        expect(restoreInvent({ ...stored(), picked: 9 })?.words).toMatchObject({
            picked: undefined
        })
    })

    it("works the verdict out again instead of reading one", () => {
        const draft = { stage: "judged", era: 1785, attempts: 1, invent: stored() } as const
        const { state } = resume({ ...draft, outcome: { kind: "survived" } } as typeof draft)
        expect(state.stage === "judged" && state.outcome.kind).toBe("broken")
    })

    it("comes back to the rule after an interrupted attack or a lost pick", () => {
        const base = { era: 1785, attempts: 1 }
        const attacking = resume({ ...base, stage: "attacking", invent: stored() })
        expect(attacking.state.stage).toBe("inventing")
        const unpicked = resume({ ...base, stage: "judged", invent: saveInvent(read) })
        expect(unpicked.state.stage).toBe("inventing")
        expect(unpicked.invent.text).toBe(picked.text)
    })
})
