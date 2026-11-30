import { describe, expect, test } from "bun:test"
import { runClassVote, sampleClassElection } from "./class-vote"

describe("class ranked vote runner", () => {
    test("runs one set of ranked ballots through every rule and spots when rules split", () => {
        const result = runClassVote(sampleClassElection.candidates, sampleClassElection.groups)
        expect(result.totalBallots).toBe(18)
        expect(result.rulesSplit).toBe(true)
        expect(result.outcomes.find(({ id }) => id === "plurality")?.winner).toBe("Museum")
        expect(result.outcomes.find(({ id }) => id === "borda")?.winner).toBe("Park")
        expect(result.outcomes.find(({ id }) => id === "irv")?.winner).toBe("Science center")
    })

    test("returns empty outcomes when zero ballots are entered", () => {
        expect(runClassVote(sampleClassElection.candidates, [])).toEqual({
            totalBallots: 0,
            outcomes: [],
            rulesSplit: false
        })
    })
})
