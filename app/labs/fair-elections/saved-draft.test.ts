import { describe, expect, it } from "bun:test"
import { knownRules } from "@/labs/fair-elections"
import { chosenRule, startInvent, withResult, withText } from "./invent"
import { readDraft } from "./read-draft"
import { type FairElectionsDraft, resume, saveInvent } from "./saved-draft"

const read = withResult(withText(startInvent, "whoever is ranked last the least"), {
    kind: "readings",
    readings: [knownRules.irv, knownRules.coombs]
})
if (read.words.kind !== "readings") throw new Error("expected readings")
const picked = { ...read, words: { ...read.words, picked: 1 } }
// What really comes back from storage: plain JSON.
const stored = () => JSON.parse(JSON.stringify(saveInvent(picked)))

const saved = (extra: object = {}): FairElectionsDraft => ({
    stage: "inventing",
    era: 1785,
    attempts: 1,
    invent: stored(),
    ...extra
})
const restore = (invent: unknown) => readDraft({ ...saved(), invent })?.invent
const resumed = (draft: FairElectionsDraft) => {
    const read = readDraft(draft)
    if (!read) throw new Error("expected a readable draft")
    return resume(read.saved, read.invent)
}

describe("saved Fair Elections work", () => {
    it("loads a draft from before checked rules were saved", () => {
        const back = readDraft(JSON.parse(JSON.stringify(saved())))
        expect(back?.saved.checked).toBeUndefined()
        expect(back?.invent.text).toBe(picked.text)
        expect(back && chosenRule(back.invent)).toEqual(knownRules.coombs)
    })

    it("roundtrips the first checked rule unchanged alongside the latest one", () => {
        const checked = {
            first: knownRules.plurality,
            latest: knownRules.borda,
            entryWords: "first",
            voteRules: [knownRules.plurality, knownRules.borda]
        }
        const back = readDraft(JSON.parse(JSON.stringify(saved({ stage: "applying", checked }))))
        expect(back?.saved.checked).toEqual(checked)
        expect(back?.saved.stage).toBe("applying")
        expect(Object.isFrozen(back?.saved.checked?.first)).toBe(true)
        expect(
            readDraft(saved({ checked: { ...checked, first: {} } }))?.saved.checked
        ).toBeUndefined()
    })
    it("restores the sentence, both readings and the pick", () => {
        const back = restore(stored())
        expect(back?.text).toBe(picked.text)
        expect(back && chosenRule(back)).toEqual(knownRules.coombs)
    })

    it("restores half-built steps as they were", () => {
        const draft = { parts: [{ kind: "points", points: ["3", ""] }], tieBreak: "" } as const
        const steps = { ...startInvent, way: "steps", draft } as const
        expect(restore(saveInvent(steps))?.draft).toEqual(draft)
    })

    it("drops old named-rule saves and tampered ones", () => {
        const old = { stage: "judged", era: 1785, attempts: 1, rule: { kind: "plurality" } }
        expect(readDraft(old)).toBeUndefined()
        expect(readDraft(saved({ era: 12 }))).toBeUndefined()
        expect(readDraft(saved({ attempts: -1 }))).toBeUndefined()
        expect(restore({ ...stored(), readings: [{ kind: "irv" }] })).toBeUndefined()
        expect(restore({ ...stored(), draft: { parts: [{}], tieBreak: "" } })).toBeUndefined()
        expect(restore({ ...stored(), picked: 9 })?.words).toMatchObject({ picked: undefined })
    })

    it("works the verdict out again instead of reading one", () => {
        const { state } = resumed(saved({ stage: "judged", outcome: { kind: "survived" } }))
        expect(state.stage === "judged" && state.outcome.kind).toBe("broken")
    })

    it("comes back to the rule after an interrupted attack or a lost pick", () => {
        expect(resumed(saved({ stage: "attacking" })).state.stage).toBe("inventing")
        const unpicked = saved({ stage: "judged", invent: saveInvent(read) })
        expect(resumed(unpicked).state.stage).toBe("inventing")
        expect(restore(saveInvent(read))?.text).toBe(picked.text)
    })
})
