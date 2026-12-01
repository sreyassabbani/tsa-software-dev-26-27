/**
 * Every lab the translator can read for. A lab brings its grammar, the checks a
 * model's reply must pass and the notes added to the shared prompt. The server and
 * the browser both use these, so nothing here may be server-only.
 */
import type { LabId, Translation } from "../../engine/translation"
import { clapPatterns } from "./clap-patterns"
import type { LabReadings } from "./client"
import { fairElections } from "./fair-elections"
import { secretMessages } from "./secret-messages"
import { tornQr } from "./torn-qr"
import { treatmentComparison } from "./treatment-comparison"

export type LabTranslator<Lab extends LabId = LabId> = {
    readonly id: Lab
    /** The whole reply as JSON Schema, usually from `translatorReplySchema`. */
    readonly replySchema: Readonly<Record<string, unknown>>
    /** What the model needs to know about this lab's grammar. */
    readonly promptNotes: string
    /**
     * The reply checked by the lab's constructor, with `text` as the learner typed it.
     * Returns nothing when the data isn't a reply. Must accept its own readings again.
     */
    readonly validate: (
        reply: unknown,
        text: string
    ) => Translation<LabReadings[Lab]["reading"], LabReadings[Lab]["detail"]> | undefined
    /** For the eval: how many different behaviors these readings have. */
    readonly distinct?: (readings: readonly LabReadings[Lab]["reading"][]) => number
}

export type LabTranslators = { readonly [Lab in LabId]?: LabTranslator<Lab> }

export const labTranslators: LabTranslators = {
    "clap-patterns": clapPatterns,
    "treatment-comparison": treatmentComparison,
    "secret-messages": secretMessages,
    "torn-qr": tornQr,
    "fair-elections": fairElections
}

/** The registered lab, typed loosely for code that treats every lab alike. */
export function labTranslator(
    lab: LabId,
    labs: LabTranslators = labTranslators
): LabTranslator | undefined {
    return labs[lab] as LabTranslator | undefined
}
