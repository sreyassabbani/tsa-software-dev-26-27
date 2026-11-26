import { describe, expect, it } from "bun:test"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import { open, openCitations, openSources } from "./open"

describe("opening beat", () => {
    it("stays within the 10-second opening budget", () => {
        expect(open.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.open)
    })

    it("cites a primary source and section for every historical caption", () => {
        for (const scene of open.scenes) {
            if (scene.id === "question") continue
            const citation = openCitations[scene.id as keyof typeof openCitations]
            expect(citation).toBeDefined()
            expect([...openSources] as readonly string[]).toContain(citation.source)
            expect(citation.section.length).toBeGreaterThan(0)
        }
    })
})
