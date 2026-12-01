import type { ReactNode } from "react"
import { SideBySide } from "./rule-evidence"

export type RevealCardProps = {
    yours: ReactNode
    yoursLabel?: string
    theirWork?: ReactNode
    inventor: ({ name: string; year: number } | { label: string }) & { words?: string }
    source: { href: string; label?: string; translationCredit?: string }
}

export function RevealCard({
    yours,
    yoursLabel = "You wrote",
    theirWork,
    inventor,
    source
}: RevealCardProps) {
    return (
        <SideBySide
            left={
                <div className="h-full rounded-tile bg-you-soft p-3">
                    <h3 className="mb-2 text-you-edge">{yoursLabel}</h3>
                    {typeof yours === "string" ? (
                        <blockquote className="whitespace-pre-line break-words">
                            <q>{yours}</q>
                        </blockquote>
                    ) : (
                        yours
                    )}
                </div>
            }
            right={
                <div className="h-full rounded-tile bg-gold-soft p-3">
                    <h3 className="editorial-sub mb-2">
                        {"label" in inventor
                            ? inventor.label
                            : `${inventor.name}, ${inventor.year}`}
                    </h3>
                    {inventor.words ? (
                        <blockquote>
                            <q>{inventor.words}</q>
                        </blockquote>
                    ) : null}
                    {theirWork}
                    <a
                        href={source.href}
                        className="inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4"
                    >
                        {source.label ?? "Source"}
                    </a>
                    {source.translationCredit ? (
                        <p className="text-ink-soft text-sm">{source.translationCredit}</p>
                    ) : null}
                </div>
            }
        />
    )
}
