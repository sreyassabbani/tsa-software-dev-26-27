import { expect, test } from "bun:test"
import { friendCheck, friendEvidence } from "./friend"
import { check, count, extend, rule } from "./rule.fixtures"

test("a rule that sends the message can always be read", () => {
    expect(friendCheck(extend(check([0])))).toEqual({ kind: "readable" })
})

test("sending all four bits as copies is readable in any order", () => {
    const backwards = rule("empty", ...[3, 2, 1, 0].map((i) => check([i])))
    expect(friendCheck(backwards).kind).toBe("readable")
})

test("reports the first two messages that would be sent the same way", () => {
    const found = friendCheck(rule("empty", count()))
    expect(found).toEqual({ kind: "collision", first: "0001", second: "0010", sent: "001" })
    if (found.kind !== "collision") return
    expect(friendEvidence(found)).toBe(
        "You send 001 for both 0001 and 0010. Your friend can’t tell which one you meant."
    )
})
