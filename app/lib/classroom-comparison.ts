import { challenges } from "@/labs/mixed-challenges/challenges"
import { festivalProgram } from "@/labs/mixed-challenges/festival"
import { nameRecapBadge, recapEditions } from "@/labs/secret-messages/recap-practice"
import { classroomCases } from "./classroom-record"
import type { learningRecord } from "./learning-record"

type LearningRows = ReturnType<typeof learningRecord>
type ClassroomCase = (typeof classroomCases)[number]

export type ClassroomSubmission = { readonly number: number; readonly rows: LearningRows }

export const classroomPairs = [
    {
        id: "recap-editions",
        title: "Weekend recap · both editions",
        cases: ["recap-0", "recap-1"],
        prompt: "Did the student change what they shared or explain why the same choice still made sense?"
    },
    {
        id: "checkout-editions",
        title: "Stage light · both sets of records",
        cases: ["checkout-copy", "checkout-original"],
        prompt: "What role did the origin of each record play in the student's decision?"
    },
    {
        id: "trip-editions",
        title: "Club trip · both sets of ballots",
        cases: ["trip-pier", "trip-park"],
        prompt: "Which ballots did the student use to justify each decision?"
    },
    {
        id: "recap-to-festival",
        title: "Weekend recap to festival shortlist",
        cases: ["recap-0", "festival"],
        prompt: "What clue did the student notice in each setting? Ask whether they used the same reasoning twice."
    }
] as const satisfies readonly {
    id: string
    title: string
    cases: readonly [ClassroomCase["id"], ClassroomCase["id"]]
    prompt: string
}[]

export type ClassroomPair = (typeof classroomPairs)[number]

const contrastDetails = {
    "recap-0": `Earlier post uses the ${nameRecapBadge(recapEditions[0]).toLowerCase()} badge.`,
    "recap-1": `Earlier post uses the ${nameRecapBadge(recapEditions[1]).toLowerCase()} badge.`,
    "checkout-copy": `Case slip was ${challenges[0].records[1].origin.toLowerCase()}.`,
    "checkout-original": `Case slip was ${challenges[3].records[1].origin.toLowerCase()}.`,
    "trip-pier": `Lake voters ranked ${challenges[1].ballots[0].ranking[1]} next.`,
    "trip-park": `Lake voters ranked ${challenges[4].ballots[0].ranking[1]} next.`,
    festival: `The old program lists ${festivalProgram.name} beside ${festivalProgram.code}.`
} satisfies Record<ClassroomPair["cases"][number], string>

export function contrastDetail(id: ClassroomPair["cases"][number]): string {
    return contrastDetails[id]
}

export function availableComparisons(submissions: readonly ClassroomSubmission[]) {
    const cases = classroomCases.filter(({ id }) =>
        submissions.some(({ rows }) => rows.some((row) => row.id === id))
    )
    const pairs = classroomPairs.filter((pair) =>
        submissions.some(({ rows }) =>
            pair.cases.every((caseId) => rows.some((row) => row.id === caseId))
        )
    )
    return { cases, pairs }
}

export function caseTitle(caseId: ClassroomCase["id"]): string {
    return classroomCases.find(({ id }) => id === caseId)?.title ?? caseId
}
