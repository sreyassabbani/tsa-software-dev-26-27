/**
 * A card whose border colour says who is speaking: the learner ("you"), Snag the
 * adversary, or history. The colours live in visual.css keyed off `data-owner`,
 * so every screen marks ownership the same way and a card cannot be unowned.
 */
import type { ComponentPropsWithoutRef } from "react"
import { cn } from "@/lib/utils"

type CardProps = ComponentPropsWithoutRef<"article"> & {
    owner: "you" | "snag" | "history"
}

export function Card({ owner, className, ...props }: CardProps) {
    return <article {...props} data-owner={owner} className={cn("owner-card", className)} />
}
