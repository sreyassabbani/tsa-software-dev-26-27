import { type RecapPractice, recapEditions } from "../secret-messages/recap-practice"
import type { PracticeAttempt } from "./attempts"
import type { FestivalDecision } from "./festival"
import { festivalProgram, festivalResult, originalSlips } from "./festival"

/**
 * Allowlisted behavioral observations derived strictly from completed device attempts.
 * Never written to persistent storage and never used to label a learner.
 */
export type ObservationKind = "distinguished-clue" | "applied-uniformly"

export type Observation = {
    readonly attemptId: "recap" | "mixed" | "festival"
    readonly kind: ObservationKind
}

export type NextProblemSuggestion = {
    readonly kind: ObservationKind
    readonly observations: readonly Observation[]
    readonly to: "/mix" | "/follow-up" | "/labs/fair-elections" | "/labs/school-match"
    readonly title: string
    readonly prompt: string
    readonly actionLabel: string
}

export type AttemptSummary = {
    readonly recapPractice?: RecapPractice
    readonly practiceAttempts?: readonly PracticeAttempt[]
    readonly festival?: FestivalDecision
}

function observeRecap(recap: RecapPractice | undefined): Observation | undefined {
    if (!recap || recap.length !== 2) return undefined
    const [first, second] = recap
    const [firstEdition, secondEdition] = recapEditions
    const firstProtected = first.kind === "leave-out" || !first.badges.includes(firstEdition)
    const secondShared = second.kind === "share" && !second.badges.includes(secondEdition)
    if (firstProtected && secondShared) {
        return { attemptId: "recap", kind: "distinguished-clue" }
    }
    return { attemptId: "recap", kind: "applied-uniformly" }
}

function observeMixed(attempts: readonly PracticeAttempt[] | undefined): Observation | undefined {
    if (!attempts || attempts.length < 2) return undefined
    const markedPairs = attempts.filter((attempt) => (attempt.marked?.length ?? 0) > 0).length
    if (markedPairs >= 2) {
        return { attemptId: "mixed", kind: "distinguished-clue" }
    }
    return { attemptId: "mixed", kind: "applied-uniformly" }
}

function observeFestival(festival: FestivalDecision | undefined): Observation | undefined {
    if (!festival) return undefined
    const outcome = festivalResult(festival)
    const keptSecond = festival.entries[1].code === originalSlips[1]
    const hidMatching = festival.entries[0].code !== festivalProgram.code && !outcome.exposed
    if (hidMatching && keptSecond && outcome.deliveries.every((d) => d.outcome === "found")) {
        return { attemptId: "festival", kind: "distinguished-clue" }
    }
    return { attemptId: "festival", kind: "applied-uniformly" }
}

/**
 * Collects allowlisted observations from completed attempts. A single attempt
 * never steers the path: at least two separate attempts must agree first.
 */
export function collectObservations(summary: AttemptSummary): readonly Observation[] {
    return [
        observeRecap(summary.recapPractice),
        observeMixed(summary.practiceAttempts),
        observeFestival(summary.festival)
    ].filter((entry): entry is Observation => entry !== undefined)
}

export function suggestNextProblem(summary: AttemptSummary): NextProblemSuggestion | undefined {
    const observations = collectObservations(summary)
    if (observations.length < 2) return undefined

    const uniform = observations.filter((obs) => obs.kind === "applied-uniformly")
    if (uniform.length >= 2) {
        return {
            kind: "applied-uniformly",
            observations: uniform,
            to: summary.festival ? "/mix" : "/follow-up",
            title: "Try a contrasting case",
            prompt: "Two situations can look alike on the surface until you check which earlier record actually applies. Pick an action before seeing feedback.",
            actionLabel: summary.festival ? "Revisit mixed cases" : "Try the festival shortlist"
        }
    }

    const distinguished = observations.filter((obs) => obs.kind === "distinguished-clue")
    if (distinguished.length >= 2) {
        return {
            kind: "distinguished-clue",
            observations: distinguished,
            to: "/labs/fair-elections",
            title: "Test your check in a new setting",
            prompt: "You checked which prior record changed each decision. Try a group-choice problem where the first rule that looks fair can still let another case slip.",
            actionLabel: "Open Fair Elections"
        }
    }

    return undefined
}
