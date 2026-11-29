import { expect, test } from "bun:test"
import { checkFriend, inferRules, runRule, toCipherSteps } from "./index"

test("passes a reversible hand reading through the public rule surface", () => {
    const result = inferRules([{ original: "AZ AZ", scrambled: "dc dc" }])
    if (result.kind !== "inferred") throw new Error(result.reason)
    const { program } = result.candidate
    expect(runRule(program, "AZ")).toEqual({ kind: "applied", output: "DC" })
    expect(checkFriend(program, "AZ")).toMatchObject({
        kind: "reversible",
        output: "DC",
        restored: "AZ"
    })
    expect(toCipherSteps(program)).toEqual([{ kind: "shift", by: 3 }])
})
