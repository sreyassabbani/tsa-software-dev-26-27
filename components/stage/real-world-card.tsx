import { ExternalLink } from "lucide-react"
import type { ReactNode } from "react"
import { TrailHeading } from "./trail"

export type RealWorldCardProps = {
    title: string
    source: { href: string; label: string; accessibleLabel?: string }
    children: ReactNode | ((sourceLink: ReactNode) => ReactNode)
}

export function RealWorldCard({ title, source, children }: RealWorldCardProps) {
    const sourceLink = (
        <a
            className="inline-flex min-h-11 w-full items-center gap-2 py-2 text-sm text-accent underline underline-offset-4"
            href={source.href}
            aria-label={source.accessibleLabel}
        >
            <ExternalLink size={16} aria-hidden="true" />
            {source.label}
        </a>
    )

    return (
        <>
            <TrailHeading>{title}</TrailHeading>
            {typeof children === "function" ? (
                children(sourceLink)
            ) : (
                <>
                    {children}
                    {sourceLink}
                </>
            )}
        </>
    )
}
