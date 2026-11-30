import type { ComponentPropsWithoutRef } from "react"
import { cn } from "@/lib/utils"

type CardProps = ComponentPropsWithoutRef<"article"> & {
    owner: "you" | "snag" | "history"
}

export function Card({ owner, className, ...props }: CardProps) {
    return <article {...props} data-owner={owner} className={cn("owner-card", className)} />
}
