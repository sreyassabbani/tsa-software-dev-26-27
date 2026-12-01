/**
 * The grammar a learner's own words are turned into: one way to decide who wins,
 * plus what happens when candidates come out even. It is plain data, so a
 * translator or an editor can write it. It only becomes a `VotingRule` through
 * `createVotingRule`.
 */

/** How one removal round chooses who leaves. */
export type Removal =
    | { readonly kind: "fewest-first" }
    | { readonly kind: "most-last" }
    /** Places are re-counted among the candidates still in. */
    | { readonly kind: "fewest-points"; readonly points: readonly number[] }
    /** The two with the fewest 1st choices meet one-on-one; the loser leaves. */
    | { readonly kind: "loses-one-on-one" }

export type Stop = "majority" | "one-left"

/** A way to decide that always names a leader. */
export type DirectCount =
    /** `points[0]` goes to a ballot's 1st choice, and so on. Later places get nothing. */
    | { readonly kind: "points"; readonly points: readonly number[] }
    | { readonly kind: "fewest-last" }
    | { readonly kind: "one-on-one-wins" }
    | { readonly kind: "rounds"; readonly remove: Removal; readonly until: Stop }

export type Count =
    | DirectCount
    /** Only winning every matchup is enough, so the rule must say what happens otherwise. */
    | { readonly kind: "beats-everyone"; readonly otherwise: DirectCount }

/** "draw" is a random order from a fixed seed, so a result can always be replayed. */
export type TieBreak = "alphabetical" | "fewest-last" | "next-choices" | "draw"

export const tieBreaks: readonly TieBreak[] = [
    "alphabetical",
    "fewest-last",
    "next-choices",
    "draw"
]

declare const checkedRule: unique symbol

/** A validated rule. The mark exists only for the type checker. */
export type VotingRule = {
    readonly count: Count
    readonly tieBreak: TieBreak
} & { readonly [checkedRule]: true }

export const ruleLimits = { places: 8, points: 1000 } as const
