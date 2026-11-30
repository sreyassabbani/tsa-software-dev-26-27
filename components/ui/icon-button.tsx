/**
 * Icon-only controls (AGENTS.md rule 15 prefers an icon to a sentence). The label
 * is required, so every icon still has a screen-reader name and a hover tooltip.
 */
import { Tooltip } from "@base-ui/react/tooltip"
import type { LucideIcon } from "lucide-react"
import type { ComponentProps, ReactElement } from "react"
import { cn } from "@/lib/utils"
import { Button } from "./button"

export function ControlTooltip({ label, control }: { label: string; control: ReactElement }) {
    return (
        <Tooltip.Root>
            <Tooltip.Trigger render={control} />
            <Tooltip.Portal>
                <Tooltip.Positioner sideOffset={6} className="z-20">
                    <Tooltip.Popup className="rounded-tile border border-rule bg-surface px-2 py-1 text-ink text-xs shadow-card">
                        {label}
                    </Tooltip.Popup>
                </Tooltip.Positioner>
            </Tooltip.Portal>
        </Tooltip.Root>
    )
}

export function IconButton({
    label,
    icon: Icon,
    className,
    ...props
}: Omit<ComponentProps<typeof Button>, "children" | "aria-label"> & {
    label: string
    icon: LucideIcon
}) {
    return (
        <ControlTooltip
            label={label}
            control={
                <Button aria-label={label} className={cn("min-w-11 px-2", className)} {...props}>
                    <Icon size={20} aria-hidden="true" />
                </Button>
            }
        />
    )
}
