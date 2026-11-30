import { Link } from "@tanstack/react-router"
import { useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import type { NextProblemSuggestion } from "@/labs/mixed-challenges/next-problem"

/** Temporary, dismissible next-problem suggestion derived only from corroborated attempts. */
export function SuggestedNext({ suggestion }: { suggestion: NextProblemSuggestion | undefined }) {
    const [dismissed, setDismissed] = useState(false)
    if (!suggestion || dismissed) return null
    return (
        <aside
            className="paper-slip mt-6 flex flex-col gap-2 print:hidden"
            aria-label="Suggested next problem"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="section-label">Suggested next</p>
                <Button tone="bare" onClick={() => setDismissed(true)}>
                    Dismiss
                </Button>
            </div>
            <h2 className="font-semibold text-base">{suggestion.title}</h2>
            <p className="max-w-prose text-sm text-ink-soft">{suggestion.prompt}</p>
            <div className="pt-1">
                <Link to={suggestion.to} className={buttonVariants({ tone: "quiet" })}>
                    {suggestion.actionLabel}
                </Link>
            </div>
        </aside>
    )
}
