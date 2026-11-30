export type StudentId = string
export type SchoolId = string

export type Market = {
    readonly students: readonly StudentId[]
    readonly schools: readonly SchoolId[]
    readonly studentPrefs: Readonly<Record<StudentId, readonly SchoolId[]>>
    readonly schoolPrefs: Readonly<Record<SchoolId, readonly StudentId[]>>
}

/** Student -> assigned school (one seat per school in these core markets). */
export type Match = Readonly<Record<StudentId, SchoolId>>

export type BlockingPair = {
    readonly student: StudentId
    readonly school: SchoolId
    readonly studentHas: SchoolId
    readonly schoolHas: StudentId
}

export const sampleMarket: Market = {
    students: ["Maya", "Noah", "Priya", "Sam"],
    schools: ["North", "River", "Oak", "West"],
    studentPrefs: {
        Maya: ["North", "River", "Oak", "West"],
        Noah: ["North", "Oak", "River", "West"],
        Priya: ["River", "North", "Oak", "West"],
        Sam: ["Oak", "North", "River", "West"]
    },
    schoolPrefs: {
        North: ["Priya", "Maya", "Noah", "Sam"],
        River: ["Maya", "Noah", "Priya", "Sam"],
        Oak: ["Noah", "Sam", "Maya", "Priya"],
        West: ["Sam", "Priya", "Maya", "Noah"]
    }
}

/** Finds every (student, school) pair who both prefer each other over their assigned partners. */
export function blockingPairs(market: Market, match: Match): readonly BlockingPair[] {
    const schoolToStudent = new Map<SchoolId, StudentId>()
    for (const student of market.students) {
        const assigned = match[student]
        if (assigned) schoolToStudent.set(assigned, student)
    }

    const pairs: BlockingPair[] = []
    for (const student of market.students) {
        const currentSchool = match[student]
        if (!currentSchool) continue
        const sPrefs = market.studentPrefs[student] ?? []
        const currentRank = sPrefs.indexOf(currentSchool)

        for (let i = 0; i < currentRank; i++) {
            const school = sPrefs[i] as SchoolId
            const schoolCurrent = schoolToStudent.get(school)
            if (!schoolCurrent) continue
            const cPrefs = market.schoolPrefs[school] ?? []
            if (cPrefs.indexOf(student) < cPrefs.indexOf(schoolCurrent)) {
                pairs.push({
                    student,
                    school,
                    studentHas: currentSchool,
                    schoolHas: schoolCurrent
                })
            }
        }
    }
    return pairs
}
