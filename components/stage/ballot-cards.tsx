import type { ReactNode } from "react"

export type BallotCard = {
    readonly label: string
    readonly choices: readonly string[]
}

export type BallotMark =
    | { readonly kind: "counted"; readonly value: string }
    | { readonly kind: "dropped" }
    | { readonly kind: "plain" }

export function BallotCards({
    label,
    ballots,
    mark
}: {
    label: string
    ballots: readonly BallotCard[]
    mark?: (ballot: BallotCard, choice: string) => BallotMark
}) {
    return (
        <figure className="min-w-0">
            <figcaption className="mb-2 text-sm text-ink-soft">{label}</figcaption>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6.8rem),1fr))] gap-2">
                {ballots.map((ballot) => (
                    <li
                        key={ballot.label}
                        className="rounded-tile border border-rule bg-surface p-2.5"
                    >
                        <p className="mb-1 border-rule border-b pb-1 text-sm font-semibold">
                            {ballot.label}
                        </p>
                        <ol className="space-y-0.5 text-sm leading-tight">
                            {ballot.choices.map((choice, index) => {
                                const state = mark?.(ballot, choice)
                                return (
                                    <li
                                        key={choice}
                                        className={
                                            state?.kind === "dropped"
                                                ? "flex gap-1 text-ink-soft line-through motion-safe:transition-colors"
                                                : "flex items-baseline gap-1"
                                        }
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="font-mono text-xs text-ink-soft"
                                        >
                                            {index + 1}
                                        </span>
                                        <span>{choice}</span>
                                        {state?.kind === "dropped" ? (
                                            <span className="sr-only"> (removed)</span>
                                        ) : null}
                                        {state?.kind === "counted" ? (
                                            <span
                                                key={state.value}
                                                className="ml-auto rounded bg-accent-soft px-0.5 font-mono text-xs text-accent motion-safe:animate-scene-in"
                                            >
                                                {state.value}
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
