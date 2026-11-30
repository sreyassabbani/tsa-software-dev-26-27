import type { ReactNode } from "react"

export type PredecessorQuote = {
    readonly text: string
    readonly citation: string
    readonly source: string
}

export type Predecessor =
    | {
          readonly kind: "recognized"
          readonly name: string
          readonly by: string
          readonly year: string
          readonly quote?: PredecessorQuote
      }
    | { readonly kind: "unknown" }

/**
 * The moment the product exists for: "You just invented ___". The learner's
 * version sits beside history's, and where they differ is the next thing to
 * talk about. When nothing in the library matches, it says so plainly.
 */
export function PredecessorCard({
    predecessor,
    yours,
    theirs
}: {
    predecessor: Predecessor
    yours: ReactNode
    theirs?: ReactNode
}) {
    if (predecessor.kind === "unknown") {
        return (
            <section aria-label="Your invention">
                <p className="text-ink-soft text-sm">You invented something</p>
                <h2 className="mt-1 font-semibold text-[28px] leading-tight tracking-tight">
                    we don't know of anyone using exactly this.
                </h2>
                <div className="mt-5">{yours}</div>
            </section>
        )
    }

    return (
        <section aria-label="Who invented it first">
            <p className="text-ink-soft text-sm">You just invented</p>
            <h2 className="mt-1 font-semibold text-[32px] leading-tight tracking-tight">
                {predecessor.name}
            </h2>
            <p className="mt-1 font-mono text-ink-soft text-sm">
                {predecessor.by}, {predecessor.year}
            </p>
            <div className="mt-5 grid gap-4 min-[28rem]:grid-cols-2">
                <div className="min-w-0">
                    <p className="mb-2 font-mono text-ink-soft text-xs uppercase tracking-wider">
                        Yours
                    </p>
                    {yours}
                </div>
                <div className="min-w-0">
                    <p className="mb-2 font-mono text-ink-soft text-xs uppercase tracking-wider">
                        Theirs
                    </p>
                    {theirs}
                    {predecessor.quote ? (
                        <figure className="mt-3 border-rule border-l-2 pl-3 text-xs text-ink-soft">
                            <blockquote className="italic leading-relaxed">
                                “{predecessor.quote.text}”
                            </blockquote>
                            <figcaption className="mt-1">
                                —{" "}
                                <a
                                    href={predecessor.quote.source}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="underline"
                                >
                                    {predecessor.quote.citation}
                                </a>
                            </figcaption>
                        </figure>
                    ) : null}
                </div>
            </div>
        </section>
    )
}
