import { expect, test } from "bun:test"
import { appendCard, firstTrail, parseTrail, serializeTrail } from "./trail"

test("saved trails round trip and validate rules", () => {
    const trail = appendCard(firstTrail, {
        kind: "read-back",
        sentence: "Mine",
        rule: { separate: false, order: "arrival", positions: [0, 1, 2, 3] }
    })
    expect(parseTrail(serializeTrail(trail))).toEqual(trail)
    expect(
        parseTrail(
            '[{"kind":"opening","sentence":""},{"kind":"reveal","rule":{"separate":false,"order":"arrival","positions":[]}}]'
        )
    ).toBeUndefined()
    expect(parseTrail("{")).toBeUndefined()
})
