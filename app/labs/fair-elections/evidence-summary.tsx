import type { LucideIcon } from "lucide-react"

export function EvidenceSummary({
    label,
    name,
    icon: Icon
}: {
    label: string
    name: string
    icon: LucideIcon
}) {
    return (
        <summary aria-label={name} className="min-h-11 py-2 font-semibold">
            <span className="inline-flex items-center gap-2 align-middle">
                <Icon size={17} className="dinner-owner-icon" aria-hidden="true" />
                {label}
            </span>
        </summary>
    )
}
