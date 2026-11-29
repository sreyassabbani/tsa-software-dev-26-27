import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { cn } from "@/lib/utils"

type ChoiceButtonProps = ComponentPropsWithoutRef<"button"> & {
    description?: ReactNode
}

export function ChoiceButton({ children, description, className, ...props }: ChoiceButtonProps) {
    return (
        <button {...props} type="button" className={cn("choice-button", className)}>
            <span className="min-w-0">
                <span className="block font-semibold">{children}</span>
                {description ? <span className="choice-description">{description}</span> : null}
            </span>
            {props["aria-pressed"] !== undefined ? (
                <span className="choice-indicator" aria-hidden="true">
                    {props["aria-pressed"] ? "✓" : "+"}
                </span>
            ) : null}
        </button>
    )
}
