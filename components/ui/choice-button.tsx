/**
 * A full-width button for picking an option, with an optional one-line
 * description under the label. It reuses Button's tones so it matches every other control.
 */
import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "./button"

type ChoiceButtonProps = ComponentPropsWithoutRef<"button"> & {
    description?: ReactNode
    tone?: "primary" | "snag" | "quiet"
}

export function ChoiceButton({
    children,
    description,
    className,
    tone = "quiet",
    ...props
}: ChoiceButtonProps) {
    return (
        <button
            {...props}
            type="button"
            className={cn(
                buttonVariants({ tone, width: "full" }),
                "choice-button items-start justify-between text-left text-[length:var(--text-mono-data)] leading-[var(--leading-mono-data)]",
                className
            )}
        >
            <span className="min-w-0">
                <span className="block font-semibold">{children}</span>
                {description ? <span className="choice-description">{description}</span> : null}
            </span>
            {/* Only toggles get a tick or plus; a plain one-shot choice has no state to show. */}
            {props["aria-pressed"] !== undefined ? (
                <span className="choice-indicator" aria-hidden="true">
                    {props["aria-pressed"] === true || props["aria-pressed"] === "true" ? "✓" : "+"}
                </span>
            ) : null}
        </button>
    )
}
