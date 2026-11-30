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
            {props["aria-pressed"] !== undefined ? (
                <span className="choice-indicator" aria-hidden="true">
                    {props["aria-pressed"] === true || props["aria-pressed"] === "true" ? "✓" : "+"}
                </span>
            ) : null}
        </button>
    )
}
