import { describe, expect, it } from "bun:test"
import { existsSync } from "node:fs"
import { join } from "node:path"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import { families } from "./index"
import { type FamilyId, revealFor, revealSpecs } from "./reveal"

describe("reveal beat timelines", () => {
    it("builds a valid <=75s reveal timeline with local archival art for every family", () => {
        for (const family of families) {
            const timeline = revealFor(family.id as FamilyId, ["Shift letters by 3"])
            expect(timeline.beat).toBe("reveal")
            expect(timeline.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.reveal)

            const imageScene = timeline.scenes.find((scene) => scene.visual.kind === "image")
            expect(imageScene).toBeDefined()
            if (imageScene?.visual.kind === "image") {
                expect(imageScene.visual.credit.length).toBeGreaterThan(0)
                const localPath = join(
                    process.cwd(),
                    "public",
                    imageScene.visual.src.replace(/^\//, "")
                )
                expect(existsSync(localPath)).toBe(true)
            }

            const compareScene = timeline.scenes.find((scene) => scene.visual.kind === "compare")
            expect(compareScene).toBeDefined()
            if (compareScene?.visual.kind === "compare") {
                expect(compareScene.visual.left.label).toBe("Yours")
                expect(compareScene.visual.right.label).toBe("Theirs")
                expect(compareScene.visual.right.rows.length).toBeGreaterThan(0)
            }
        }
    })
})

it("links every archival image to its public-domain file page", () => {
    for (const spec of Object.values(revealSpecs)) {
        expect(spec.imageSource).toStartWith("https://commons.wikimedia.org/wiki/File:")
    }
})
