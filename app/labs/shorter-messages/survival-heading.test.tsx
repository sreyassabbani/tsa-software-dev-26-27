import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { arsenal, createInvention, firstEra, PRESET_TABLES } from "@/labs/shorter-messages"
import { SurvivalHeading } from "./survival-heading"

describe("surviving an early attack", () => {
    test("does not claim an ambiguous code has one reading", () => {
        const made = createInvention(PRESET_TABLES["short-common"])
        if (made.kind !== "valid") throw new Error(made.reason)
        expect(arsenal.attack(made.invention, firstEra).kind).toBe("survived")
        expect(made.invention.uniquelyDecodable).toBe(false)
        const html = renderToStaticMarkup(
            <SurvivalHeading uniquelyDecodable={made.invention.uniquelyDecodable} />
        )
        expect(html).toContain("Nothing has broken your code yet")
        expect(html).not.toContain("Every message reads one way")
    })
})
