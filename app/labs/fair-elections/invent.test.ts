import { describe, expect, it } from "bun:test"
import {
    arsenal,
    authoringOptions,
    BURLINGTON_FINALISTS,
    createInvention,
    evaluateRule,
    firstEra,
    knownRules,
    newPart
} from "@/labs/fair-elections"
import { chosenRule, draftFromRule, startInvent, stepsResult, withResult, withText } from "./invent"

const typed = withText(startInvent, "whoever is ranked last the least")

describe("invent screen state", () => {
    it("has nothing to send on a blank page", () => {
        expect(chosenRule(startInvent)).toBeUndefined()
    })

    it("opens a translated count for editing as the same steps", () => {
        for (const rule of Object.values(knownRules)) {
            expect(stepsResult(draftFromRule(rule))).toEqual({ kind: "valid", rule })
        }
    })

    it("never offers a finished last-place count in authoring options", () => {
        expect(authoringOptions.map(({ kind }) => kind)).not.toContain("last-places")
    })

    it("asks for a counting decision even if the learner picked a tie break first", () => {
        for (const { kind } of authoringOptions) {
            const draft = { parts: [newPart(kind)], tieBreak: "alphabetical" } as const
            expect(chosenRule({ ...startInvent, way: "steps", draft })).toBeUndefined()
        }
    })

    it("builds two distinct by-hand procedures on the same ballots with exact counterexamples", () => {
        const points = stepsResult({
            parts: [{ kind: "points", points: ["2", "1"] }],
            tieBreak: "alphabetical"
        })
        const rounds = stepsResult({
            parts: [{ kind: "rounds", remove: "fewest-first", points: [""], until: "majority" }],
            tieBreak: "alphabetical"
        })
        if (points.kind !== "valid" || rounds.kind !== "valid") {
            throw new Error("expected valid by-hand rules")
        }
        expect(evaluateRule(BURLINGTON_FINALISTS, points.rule).winner).toBe("Andy Montroll")
        expect(evaluateRule(BURLINGTON_FINALISTS, rounds.rule).winner).toBe("Bob Kiss")
        const pointsOutcome = arsenal.attack(createInvention(points.rule), firstEra)
        const roundsOutcome = arsenal.attack(createInvention(rounds.rule), firstEra)
        expect(pointsOutcome.kind).toBe("broken")
        expect(roundsOutcome.kind).toBe("broken")
        if (pointsOutcome.kind !== "broken" || roundsOutcome.kind !== "broken") {
            throw new Error("expected both searches to find a counterexample")
        }
        expect(pointsOutcome.evidence).toMatchObject({
            kind: "condorcet-failure",
            condorcetWinner: "A",
            ruleWinner: "B",
            election: {
                groups: [
                    { ranking: ["A", "B", "C"], count: 3 },
                    { ranking: ["B", "C", "A"], count: 2 }
                ]
            }
        })
        expect(roundsOutcome.evidence).toMatchObject({
            kind: "condorcet-failure",
            condorcetWinner: "B",
            ruleWinner: "C",
            election: {
                groups: [
                    { ranking: ["A", "B", "C"], count: 4 },
                    { ranking: ["C", "B", "A"], count: 3 },
                    { ranking: ["B", "C", "A"], count: 2 }
                ]
            }
        })
    })

    it("sends a single reading as it is", () => {
        const read = withResult(typed, { kind: "readings", readings: [knownRules.irv] })
        expect(chosenRule(read)).toBe(knownRules.irv)
    })

    it("waits for a pick between two readings", () => {
        const read = withResult(typed, {
            kind: "readings",
            readings: [knownRules.irv, knownRules.coombs]
        })
        expect(chosenRule(read)).toBeUndefined()
        if (read.words.kind !== "readings") throw new Error("expected readings")
        const picked = { ...read, words: { ...read.words, picked: 1 } }
        expect(chosenRule(picked)).toBe(knownRules.coombs)
    })

    it("opens the step editor with the sentence kept when no model answers", () => {
        const off = withResult(typed, { kind: "unavailable", reason: "offline" })
        expect(off.way).toBe("steps")
        expect(off.text).toBe(typed.text)
        expect(chosenRule(off)).toBeUndefined()
    })

    it("drops a reading as soon as the sentence changes", () => {
        const read = withResult(typed, { kind: "readings", readings: [knownRules.irv] })
        expect(chosenRule(withText(read, "something else"))).toBeUndefined()
    })
})
