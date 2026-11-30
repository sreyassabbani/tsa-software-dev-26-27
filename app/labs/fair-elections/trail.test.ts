import { expect, test } from "bun:test"
import { knownRules } from "@/labs/fair-elections"
import { dinnerLearnerEvents } from "./learner-events"
import { readDraft } from "./read-draft"
import { resumeTrail, startTrail } from "./resume-trail"
import { type FairElectionsDraft, saveInvent } from "./saved-draft"
import { restoreVotes } from "./saved-votes"
import { acceptedRules, activeCard, appendCard, type DinnerTrail, reviseCard } from "./trail"

const initial = startTrail("whichever place gets the most first choices")
const writing = initial[0].writing
const rule = knownRules.plurality
const readBack = { kind: "read-back", rule, writing } as const
const vote = restoreVotes([rule])[0]
if (!vote) throw new Error("expected an earlier example")

function save(trail?: DinnerTrail): FairElectionsDraft {
    return {
        stage: "inventing",
        era: 1951,
        attempts: 0,
        invent: saveInvent({ ...writing, words: { kind: "blank" } }),
        trail
    }
}

test("rejects impossible actions and replaces only the in-flight translation", () => {
    expect(appendCard(initial, { kind: "baseball-answer", answer: "Rick Porcello" })).toBe(initial)
    const resolved = reviseCard(initial, readBack)
    expect(resolved[0]).toBe(initial[0])
    expect(resolved).toEqual([initial[0], readBack])
    expect(reviseCard(resolved, { ...readBack, rule: knownRules.borda })).toBe(resolved)
})

test("keeps earlier evidence and the chosen verdict when a repaired draft is saved", () => {
    const read = reviseCard(initial, readBack)
    const broken = appendCard(read, { kind: "objection", vote, opening: "first" })
    const judged = appendCard(broken, { kind: "verdict", vote, answer: "unfair" })
    const changing = appendCard(judged, { kind: "change", writing })
    const updated = reviseCard(changing, {
        kind: "change",
        writing: { ...writing, text: "give 2 points for first, 1 for second" }
    })
    const restored = resumeTrail(JSON.parse(JSON.stringify(save(updated))))
    expect(restored).toEqual(updated)
    expect(updated.slice(0, -1)).toEqual([...judged])
    expect(acceptedRules(restored).first).toEqual(rule)
})

test("checks saved rule data and falls back to a valid older draft", () => {
    const invalidTrail = [
        ...initial.slice(0, 1),
        { ...readBack, rule: { ...rule, tieBreak: "invalid" } }
    ]
    const restored = readDraft({ ...save(), trail: invalidTrail })
    expect(restored?.saved.trail).toBeUndefined()
    if (!restored) throw new Error("expected a valid underlying draft")
    expect(activeCard(resumeTrail(restored.saved))).toMatchObject({ kind: "problem", writing })
})

test("restores an old real-vote draft with the two accepted rules", () => {
    const legacy: FairElectionsDraft = {
        ...save(),
        stage: "applying",
        checked: { first: rule, latest: knownRules.borda, voteRules: [rule] }
    }
    const trail = resumeTrail(legacy)
    expect(trail.map(({ kind }) => kind)).toEqual(["problem", "history", "baseball"])
    expect(activeCard(trail)).toMatchObject({ first: rule, rule: knownRules.borda, revised: true })
    expect(resumeTrail(JSON.parse(JSON.stringify(save(trail))))).toEqual(trail)
})

test("can resume an interrupted translation on the same browser entry", () => {
    const saved = { ...save(initial), entryWords: writing.text }
    expect(activeCard(resumeTrail(saved, writing.text))).toMatchObject({ kind: "reading", writing })
    const second = "give 2 points for first, 1 for second"
    expect(activeCard(resumeTrail(saved, second))).toMatchObject({
        kind: "reading",
        writing: { text: second }
    })
})

test("records the restaurant Snag found and never awards XP when resuming a card", () => {
    const read = reviseCard(initial, readBack)
    const broken = appendCard(read, { kind: "objection", vote, opening: "first" })
    expect(dinnerLearnerEvents(initial, read, "run", 1)).toMatchObject([{ kind: "rule-written" }])
    expect(dinnerLearnerEvents(read, broken, "run", 1)).toMatchObject([
        { kind: "snag-broke", place: "Pizza" }
    ])
    expect(dinnerLearnerEvents(undefined, broken, "run", 2)).toEqual([])
    expect(dinnerLearnerEvents(broken, broken, "run", 2)).toEqual([])
})

test("awards a hold only when the dinner check reports a hold", () => {
    const read = reviseCard(initial, readBack)
    const seen = appendCard(read, { kind: "no-new-group", result: "seen" })
    const held = appendCard(read, { kind: "no-new-group", result: "held" })
    expect(dinnerLearnerEvents(read, seen, "run", 1)).toEqual([])
    expect(dinnerLearnerEvents(read, held, "run", 1)).toMatchObject([{ kind: "rule-held" }])
})
