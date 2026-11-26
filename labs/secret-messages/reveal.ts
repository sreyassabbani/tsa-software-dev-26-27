import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import { type FamilyId, revealSpecs } from "./reveal-data"

export { type FamilyId, revealSpecs } from "./reveal-data"

export function theirsRows(familyId: FamilyId): readonly string[] {
    return revealSpecs[familyId].theirs
}

/**
 * Builds a <=75s historical reveal timeline for a recognized cipher family,
 * placing the learner's own steps beside the historical method.
 */
export function revealFor(
    familyId: FamilyId,
    yourRows: readonly string[]
): Timeline<StandardVisual> {
    const spec = revealSpecs[familyId]
    const leftRows = yourRows.length > 0 ? yourRows : ["Custom cipher steps"]

    return createTimeline<StandardVisual>("reveal", [
        {
            id: "who",
            durationMs: 4200,
            caption: `${spec.who} (${spec.when}).`,
            visual: {
                kind: "title",
                kicker: "You just invented",
                text: spec.name
            }
        },
        {
            id: "artifact",
            durationMs: 6500,
            caption: spec.artifactCaption,
            visual: {
                kind: "image",
                src: spec.imageSrc,
                alt: spec.imageAlt,
                credit: spec.imageCredit
            }
        },
        {
            id: "compare",
            durationMs: 6500,
            caption: spec.compareCaption,
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: leftRows },
                right: { label: "Theirs", rows: spec.theirs }
            }
        },
        {
            id: "legacy",
            durationMs: 5000,
            caption: spec.legacyCaption,
            visual: {
                kind: "title",
                kicker: `${spec.who}, ${spec.when}`,
                text: spec.legacyText
            }
        }
    ])
}
