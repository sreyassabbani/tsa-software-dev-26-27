import type { Market, Match, SchoolId, StudentId } from "./market"
import type { MatchRule } from "./rule"

/**
 * Runs a matching rule deterministically on a 1-to-1 market.
 */
export function evaluateMatch(market: Market, rule: MatchRule): Match {
    if (rule.proposer === "one-list") return oneListMatch(market)
    if (rule.proposer === "students") {
        return rule.seats === "locked"
            ? immediateStudentsMatch(market)
            : deferredStudentsMatch(market)
    }
    return rule.seats === "locked" ? immediateSchoolsMatch(market) : deferredSchoolsMatch(market)
}

function oneListMatch(market: Market): Match {
    const taken = new Set<SchoolId>()
    const match: Record<StudentId, SchoolId> = {}
    for (const student of market.students) {
        const pick = (market.studentPrefs[student] ?? []).find((s) => !taken.has(s))
        if (pick) {
            taken.add(pick)
            match[student] = pick
        }
    }
    return match
}

function immediateStudentsMatch(market: Market): Match {
    const match: Record<StudentId, SchoolId> = {}
    const schoolTaken = new Map<SchoolId, StudentId>()
    for (let round = 0; round < market.schools.length; round++) {
        const applicants = new Map<SchoolId, StudentId[]>()
        for (const student of market.students) {
            if (match[student]) continue
            const school = market.studentPrefs[student]?.[round]
            if (!school || schoolTaken.has(school)) continue
            applicants.set(school, [...(applicants.get(school) ?? []), student])
        }
        for (const [school, group] of applicants) {
            const prefs = market.schoolPrefs[school] ?? []
            const best = [...group].sort((a, b) => prefs.indexOf(a) - prefs.indexOf(b))[0]
            if (best) {
                schoolTaken.set(school, best)
                match[best] = school
            }
        }
    }
    return match
}

function immediateSchoolsMatch(market: Market): Match {
    const match: Record<StudentId, SchoolId> = {}
    const schoolUsed = new Set<SchoolId>()
    for (let round = 0; round < market.students.length; round++) {
        const offers = new Map<StudentId, SchoolId[]>()
        for (const school of market.schools) {
            if (schoolUsed.has(school)) continue
            const student = market.schoolPrefs[school]?.[round]
            if (!student || match[student]) continue
            offers.set(student, [...(offers.get(student) ?? []), school])
        }
        for (const [student, group] of offers) {
            const prefs = market.studentPrefs[student] ?? []
            const best = [...group].sort((a, b) => prefs.indexOf(a) - prefs.indexOf(b))[0]
            if (best) {
                schoolUsed.add(best)
                match[student] = best
            }
        }
    }
    return match
}

function deferredStudentsMatch(market: Market): Match {
    const nextIdx = new Map(market.students.map((s) => [s, 0]))
    const heldBySchool = new Map<SchoolId, StudentId>()
    const free = [...market.students]
    while (free.length > 0) {
        const student = free.shift() as StudentId
        const idx = nextIdx.get(student) ?? 0
        const school = market.studentPrefs[student]?.[idx]
        if (!school) continue
        nextIdx.set(student, idx + 1)
        const current = heldBySchool.get(school)
        if (!current) {
            heldBySchool.set(school, student)
            continue
        }
        const prefs = market.schoolPrefs[school] ?? []
        if (prefs.indexOf(student) < prefs.indexOf(current)) {
            heldBySchool.set(school, student)
            free.push(current)
        } else {
            free.push(student)
        }
    }
    const match: Record<StudentId, SchoolId> = {}
    for (const [school, student] of heldBySchool) match[student] = school
    return match
}

function deferredSchoolsMatch(market: Market): Match {
    const nextIdx = new Map(market.schools.map((s) => [s, 0]))
    const heldByStudent = new Map<StudentId, SchoolId>()
    const free = [...market.schools]
    while (free.length > 0) {
        const school = free.shift() as SchoolId
        const idx = nextIdx.get(school) ?? 0
        const student = market.schoolPrefs[school]?.[idx]
        if (!student) continue
        nextIdx.set(school, idx + 1)
        const current = heldByStudent.get(student)
        if (!current) {
            heldByStudent.set(student, school)
            continue
        }
        const prefs = market.studentPrefs[student] ?? []
        if (prefs.indexOf(school) < prefs.indexOf(current)) {
            heldByStudent.set(student, school)
            free.push(current)
        } else {
            free.push(school)
        }
    }
    return Object.fromEntries(heldByStudent)
}
