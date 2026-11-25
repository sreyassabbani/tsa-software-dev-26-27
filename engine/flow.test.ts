import { describe, expect, test } from "bun:test"
import { type FlowEvent, type FlowState, startFlow, transition } from "./flow"

type Outcome = { readonly kind: "broken" | "survived" }
type State = FlowState<Outcome, string>
type Event = FlowEvent<Outcome, string>

function run(state: State, ...events: Event[]): State {
    let current = state
    for (const event of events) {
        const result = transition(current, event)
        if (!result.ok) {
            throw new Error(result.reason)
        }
        current = result.state
    }
    return current
}

const broken: Outcome = { kind: "broken" }
const survived: Outcome = { kind: "survived" }

describe("lab flow", () => {
    test("goes from the problem to an attack, counting attempts", () => {
        const state = run(startFlow(1586), { type: "begin" }, { type: "submit" })
        expect(state).toEqual({ stage: "attacking", era: 1586, attempts: 1 })
    })

    test("a broken invention goes back to the workbench", () => {
        const state = run(
            startFlow(1586),
            { type: "begin" },
            { type: "submit" },
            { type: "judge", outcome: broken, found: "substitution" },
            { type: "repair" },
            { type: "submit" }
        )
        expect(state).toEqual({ stage: "attacking", era: 1586, attempts: 2 })
    })

    test("a surviving invention can face the next era", () => {
        const state = run(
            startFlow(1586),
            { type: "begin" },
            { type: "submit" },
            { type: "judge", outcome: survived, found: "bellaso" },
            { type: "advanceEra", era: 1863 }
        )
        expect(state).toEqual({ stage: "attacking", era: 1863, attempts: 1 })
    })

    test("runs all the way to the end", () => {
        const state = run(
            startFlow(1586),
            { type: "begin" },
            { type: "submit" },
            { type: "judge", outcome: survived, found: "bellaso" },
            { type: "reveal" },
            { type: "apply" },
            { type: "finish" }
        )
        expect(state).toEqual({ stage: "finished", attempts: 1 })
    })

    test("refuses transitions that make no sense, with a reason", () => {
        expect(transition(startFlow(1586), { type: "reveal" })).toEqual({
            ok: false,
            reason: "Can't reveal while opening."
        })

        const judgedBroken = run(
            startFlow(1586),
            { type: "begin" },
            { type: "submit" },
            { type: "judge", outcome: broken, found: "substitution" }
        )
        expect(transition(judgedBroken, { type: "advanceEra", era: 1863 })).toMatchObject({
            ok: false
        })

        const judgedSurvived = run(
            startFlow(1586),
            { type: "begin" },
            { type: "submit" },
            { type: "judge", outcome: survived, found: "bellaso" }
        )
        expect(transition(judgedSurvived, { type: "advanceEra", era: 1500 })).toMatchObject({
            ok: false
        })
    })
})
