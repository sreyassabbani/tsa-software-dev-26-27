/** The only way a voting rule enters the engine: from the translator or from the step editor. */
import type { DetailKey } from "./details"
import {
    type Count,
    type DirectCount,
    type Removal,
    ruleLimits,
    type Stop,
    type TieBreak,
    tieBreaks,
    type VotingRule
} from "./rule"

export type RuleResult =
    | { readonly kind: "valid"; readonly rule: VotingRule }
    | { readonly kind: "invalid"; readonly reason: string; readonly detail?: DetailKey }

class Refusal {
    constructor(
        readonly reason: string,
        readonly detail?: DetailKey
    ) {}
}

function refuse(reason: string, detail?: DetailKey): never {
    throw new Refusal(reason, detail)
}

const unreadable = "That isn’t a way of counting ballots that we can follow."

/** Strict modes fill unused fields with null, so a null extra counts as absent. */
function fields(input: unknown, names: readonly string[]): Record<string, unknown> {
    if (typeof input !== "object" || input === null || Array.isArray(input)) refuse(unreadable)
    const data = input as Record<string, unknown>
    for (const [name, value] of Object.entries(data)) {
        if (!names.includes(name) && value !== null) refuse(unreadable)
    }
    return data
}

function kindOf(input: unknown, detail: DetailKey): unknown {
    if (input === undefined || input === null) refuse("Part of the rule is missing.", detail)
    return (input as { kind?: unknown }).kind
}

function createPoints(input: unknown): readonly number[] {
    if (!Array.isArray(input) || input.length === 0) {
        refuse("Say how many points each place gets.", "points")
    }
    if (input.length > ruleLimits.places) refuse(`Use ${ruleLimits.places} places or fewer.`)
    const points = input.map((value: unknown) => {
        if (typeof value !== "number" || !Number.isFinite(value)) {
            refuse("Every place needs a number of points.", "points")
        }
        if (value < 0 || value > ruleLimits.points) {
            refuse(`Points go from 0 to ${ruleLimits.points}.`, "points")
        }
        return value
    })
    if (points.every((value) => value === 0)) refuse("No place gets any points yet.", "points")
    return Object.freeze(points)
}

function createRemoval(input: unknown): Removal {
    const kind = kindOf(input, "remove-who")
    if (kind === "fewest-first" || kind === "most-last" || kind === "loses-one-on-one") {
        fields(input, ["kind"])
        return Object.freeze({ kind })
    }
    if (kind === "fewest-points") {
        const { points } = fields(input, ["kind", "points"])
        return Object.freeze({ kind, points: createPoints(points) })
    }
    return refuse("Say which candidate leaves in each round.", "remove-who")
}

function createDirect(input: unknown, missing: DetailKey): DirectCount {
    const kind = kindOf(input, missing)
    if (kind === "fewest-last" || kind === "one-on-one-wins") {
        fields(input, ["kind"])
        return Object.freeze({ kind })
    }
    if (kind === "points") {
        const { points } = fields(input, ["kind", "points"])
        return Object.freeze({ kind, points: createPoints(points) })
    }
    if (kind === "rounds") {
        const { remove, until } = fields(input, ["kind", "remove", "until"])
        const removal = createRemoval(remove)
        if (until !== "majority" && until !== "one-left") {
            refuse("Say when the rounds stop.", "stop-when")
        }
        return Object.freeze({ kind, remove: removal, until: until as Stop })
    }
    return refuse("Say what decides who wins.", missing)
}

function createCount(input: unknown): Count {
    if (kindOf(input, "how-to-win") !== "beats-everyone") return createDirect(input, "how-to-win")
    const { otherwise } = fields(input, ["kind", "otherwise"])
    return Object.freeze({
        kind: "beats-everyone",
        otherwise: createDirect(otherwise, "nobody-beats-all")
    })
}

export function createVotingRule(input: unknown): RuleResult {
    try {
        const data = fields(input, ["count", "tieBreak"])
        const count = createCount(data.count)
        // Never filled in for the learner: how ties break is theirs to decide.
        if (!tieBreaks.includes(data.tieBreak as TieBreak)) {
            refuse("Say what happens when candidates come out even.", "tie-break")
        }
        const rule = Object.freeze({ count, tieBreak: data.tieBreak as TieBreak })
        return { kind: "valid", rule: rule as VotingRule }
    } catch (error) {
        if (!(error instanceof Refusal)) throw error
        return { kind: "invalid", reason: error.reason, detail: error.detail }
    }
}
