/** Flow stages that lab drafts persist and resume across reloads. */
export const LAB_DRAFT_STAGES = [
    "opening",
    "inventing",
    "attacking",
    "judged",
    "revealing",
    "applying"
] as const

export type LabDraftStage = (typeof LAB_DRAFT_STAGES)[number]
