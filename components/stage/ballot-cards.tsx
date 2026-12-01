import { Users } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type BallotCard = {
    readonly id?: string
    readonly label: string
    readonly choices: readonly string[]
    readonly voters?: number
    /** Names shown on a card that stands for several people with the same list. */
    readonly people?: string
}

export type BallotMark =
    | {
          readonly kind: "counted"
          readonly value: string
          readonly rank?: number
          readonly label?: string
      }
    | { readonly kind: "dropped" }
    | { readonly kind: "plain"; readonly rank?: number }

export function BallotCards({
    label,
    ballots,
    compact = false,
    favoriteLabel,
    mark,
    activeBallot
}: {
    label?: string
    ballots: readonly BallotCard[]
    compact?: boolean
    favoriteLabel?: string
    activeBallot?: number
    mark?: (ballot: BallotCard, choice: string) => BallotMark
}) {
    return (
        <figure className="stage-ballots min-w-0" data-compact={compact || undefined}>
            {label ? <figcaption className="mb-2 text-sm text-ink-soft">{label}</figcaption> : null}
            <ul
                className={cn(
                    "grid gap-2",
                    compact
                        ? "grid-cols-[repeat(auto-fit,minmax(min(100%,5rem),1fr))]"
                        : "grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))]"
                )}
            >
                {ballots.map((ballot, ballotIndex) => (
                    <li
                        key={ballot.id ?? ballot.label}
                        className={cn(
                            "min-w-0 rounded-tile border border-rule bg-surface motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-300",
                            activeBallot === ballotIndex &&
                                "border-accent bg-accent-soft shadow-sm",
                            compact ? "px-1 py-1.5 sm:p-2" : "p-2.5"
                        )}
                    >
                        <p className="mb-1 flex items-center gap-1 border-rule border-b pb-1 text-sm font-semibold">
                            {ballot.people ? (
                                <>
                                    <span className="min-w-0">{ballot.people}</span>
                                    {ballot.voters && ballot.voters > 1 ? (
                                        <span
                                            aria-hidden="true"
                                            className="ml-auto shrink-0 font-mono text-xs font-normal text-ink-soft"
                                        >
                                            ×{ballot.voters}
                                        </span>
                                    ) : null}
                                </>
                            ) : ballot.voters === undefined ? (
                                ballot.label
                            ) : (
                                <>
                                    <Users
                                        size={15}
                                        aria-hidden="true"
                                        className="shrink-0"
                                        style={{ color: "var(--owner-color, currentColor)" }}
                                    />
                                    <span aria-hidden="true">×{ballot.voters}</span>
                                    <span className="sr-only">{ballot.label}</span>
                                </>
                            )}
                        </p>
                        <ol
                            className={cn(
                                "space-y-0.5 leading-tight",
                                compact ? "text-[0.8125rem]" : "text-sm"
                            )}
                        >
                            {ballot.choices.map((choice, index) => {
                                const state = mark?.(ballot, choice)
                                const rank =
                                    state?.kind === "dropped"
                                        ? undefined
                                        : (state?.rank ?? index + 1)
                                const favorite = favoriteLabel && rank === 1
                                return (
                                    <li
                                        key={choice}
                                        className={
                                            state?.kind === "dropped"
                                                ? "flex gap-1 text-ink-soft line-through motion-safe:transition-colors"
                                                : cn(
                                                      "flex items-baseline gap-x-0.5 rounded-sm sm:gap-x-1",
                                                      activeBallot === ballotIndex &&
                                                          state?.kind === "counted" &&
                                                          "bg-accent-soft font-semibold text-accent"
                                                  )
                                        }
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="shrink-0 font-mono text-xs text-ink-soft"
                                        >
                                            {rank ?? "–"}
                                        </span>
                                        {favorite ? (
                                            <span className="sr-only">{favoriteLabel}</span>
                                        ) : null}
                                        <span
                                            key={state?.kind === "dropped" ? "removed" : "choice"}
                                            className={cn(
                                                "min-w-0",
                                                state?.kind === "dropped" &&
                                                    "motion-safe:animate-scene-in"
                                            )}
                                        >
                                            {choice}
                                        </span>
                                        {state?.kind === "dropped" ? (
                                            <span className="sr-only"> (removed)</span>
                                        ) : null}
                                        {state?.kind === "counted" ? (
                                            <span
                                                key={state.value}
                                                className="ml-auto shrink-0 whitespace-nowrap rounded bg-accent-soft px-0.5 font-mono text-xs text-accent motion-safe:animate-scene-in"
                                            >
                                                <span aria-hidden={state.label ? true : undefined}>
                                                    {state.value}
                                                </span>
                                                {state.label ? (
                                                    <span className="sr-only"> {state.label}</span>
                                                ) : null}
                                            </span>
                                        ) : null}
                                    </li>
                                )
                            })}
                        </ol>
                    </li>
                ))}
            </ul>
        </figure>
    )
}

export function VisibleProblem({ title, children }: { title: string; children: ReactNode }) {
    return (
        <>
            <h1 className="editorial-title" tabIndex={-1}>
                {title}
            </h1>
            <div className="mt-5">{children}</div>
        </>
    )
}
