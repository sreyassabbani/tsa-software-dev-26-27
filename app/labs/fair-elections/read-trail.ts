import { readHint } from "@/app/translator/hint"
import { createVotingRule, type Draft, type VotingRule } from "@/labs/fair-elections"
import type { Check } from "@/labs/fair-elections/checks"
import { detailKeys } from "@/labs/fair-elections/details"
import { dinnerPlaces } from "@/labs/fair-elections/dinner"
import type { SavedVote } from "./saved-votes"
import { canFollow, type DinnerCard, type DinnerTrail, type Writing } from "./trail"

const reasons = [
    "offline",
    "no-model",
    "timeout",
    "error",
    "named-method",
    "unsupported",
    "stuck"
] as const

function record(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

function member<T extends string>(values: readonly T[], value: unknown): value is T {
    return typeof value === "string" && values.includes(value as T)
}

function readRule(data: unknown): VotingRule | undefined {
    const result = createVotingRule(data)
    return result.kind === "valid" ? result.rule : undefined
}

const containsAll = (ranking: readonly unknown[], places: readonly string[]) =>
    places.every((place) => ranking.includes(place))

function readCheck(value: unknown): Check | undefined {
    if (!record(value) || !record(value.election)) return
    const { candidates, groups } = value.election
    if (
        !Array.isArray(candidates) ||
        candidates.length !== dinnerPlaces.length ||
        !dinnerPlaces.every((place) => candidates.includes(place)) ||
        !Array.isArray(groups) ||
        groups.length === 0
    )
        return
    const places: readonly string[] = candidates
    for (const group of groups) {
        if (
            !record(group) ||
            !Number.isSafeInteger(group.count) ||
            Number(group.count) < 1 ||
            !Array.isArray(group.ranking) ||
            group.ranking.length !== candidates.length ||
            !containsAll(group.ranking, places)
        )
            return
    }
    const election = { candidates, groups }
    if (value.kind === "condorcet-failure") return { kind: value.kind, election }
    if (value.kind === "spoiler" && member(dinnerPlaces, value.droppedLoser)) {
        return { kind: value.kind, election, droppedLoser: value.droppedLoser }
    }
}

function readVote(value: unknown): SavedVote | undefined {
    if (!record(value)) return
    const baseline = readRule(value.baseline)
    const check = readCheck(value.check)
    if (baseline && check) return { baseline, check }
}

function readCard(
    value: unknown,
    validDraft: (value: unknown) => value is Draft
): DinnerCard | undefined {
    if (!record(value)) return
    const { kind } = value
    if (
        kind === "baseball-answer" &&
        member(["Justin Verlander", "Rick Porcello"] as const, value.answer)
    ) {
        return { kind, answer: value.answer }
    }
    if (kind === "no-new-group" && member(["held", "seen"] as const, value.result)) {
        return { kind, result: value.result }
    }
    if (kind === "objection" || kind === "verdict") {
        const vote = readVote(value.vote)
        if (!vote) return
        if (kind === "objection" && member(["first", "fixed", "another"] as const, value.opening)) {
            return { kind, vote, opening: value.opening }
        }
        if (kind === "verdict" && member(["fair", "unfair"] as const, value.answer)) {
            return { kind, vote, answer: value.answer }
        }
        return
    }
    const rule = readRule(value.rule)
    if (kind === "earlier-groups" && rule && Array.isArray(value.votes)) {
        const votes = value.votes.map(readVote)
        if (votes.every((vote) => vote !== undefined)) return { kind, rule, votes }
    }
    if (!record(value.writing)) return
    const { way, text, draft } = value.writing
    if ((way !== "steps" && way !== "words") || typeof text !== "string" || !validDraft(draft))
        return
    const writing: Writing = { way, text, draft }
    switch (kind) {
        case "problem": {
            if (value.carried === undefined) return { kind, writing }
            if (!record(value.carried) || !Array.isArray(value.carried.votes)) return
            const first = readRule(value.carried.first)
            const votes = value.carried.votes.map(readVote)
            if (first && votes.every((vote) => vote !== undefined)) {
                return { kind, writing, carried: { first, votes } }
            }
            return
        }
        case "change":
        case "editor":
            return { kind, writing }
        case "reading":
            if (value.detail === undefined || member(detailKeys, value.detail)) {
                return { kind, writing, detail: value.detail }
            }
            return
        case "detail":
            if (member(detailKeys, value.detail)) {
                const answer = typeof value.answer === "string" ? value.answer : undefined
                return { kind, writing, detail: value.detail, answer }
            }
            return
        case "could-not-read":
            if (member(reasons, value.reason) && typeof value.sentence === "string") {
                return {
                    kind,
                    writing,
                    sentence: value.sentence,
                    reason: value.reason,
                    draft: validDraft(value.draft) ? value.draft : undefined,
                    help:
                        record(value.help) && value.help.kind !== "pending"
                            ? readHint("fair-elections", value.help, value.sentence)
                            : undefined
                }
            }
            return
        case "compare": {
            if (!Array.isArray(value.rules) || value.rules.length > 6) return
            const [first, second, ...rest] = value.rules.map(readRule)
            if (first && second && rest.every((item) => item !== undefined)) {
                return { kind, writing, rules: [first, second, ...rest] }
            }
            return
        }
        case "read-back":
        case "history":
            if (rule) return { kind, writing, rule }
            return
        case "baseball": {
            const first = readRule(value.first)
            if (rule && first && typeof value.revised === "boolean") {
                return { kind, writing, rule, first, revised: value.revised }
            }
        }
    }
}

export function restoreTrail(
    value: unknown,
    validDraft: (value: unknown) => value is Draft
): DinnerTrail | undefined {
    if (!Array.isArray(value)) return
    const [first, ...rest] = value.map((card) => readCard(card, validDraft))
    if (first?.kind !== "problem") return
    const trail: [typeof first, ...DinnerCard[]] = [first]
    for (const card of rest) {
        const previous = trail.at(-1) ?? first
        if (!card || !canFollow(previous, card)) return
        trail.push(card)
    }
    return trail
}
