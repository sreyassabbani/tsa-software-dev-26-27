import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
    "inline-flex min-h-[var(--control-min-height)] select-none items-center justify-center gap-2 rounded-tile px-[var(--pad-control-x)] py-[var(--pad-control-y)] text-center font-semibold text-[length:var(--text-body)] leading-[var(--leading-body)] outline-none transition-colors duration-150 active:opacity-75 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-40",
    {
        variants: {
            tone: {
                primary: "bg-accent text-white hover:bg-accent/90",
                quiet: "border border-control bg-surface text-ink hover:bg-paper-deep",
                bare: "text-ink-soft underline-offset-4 hover:text-ink hover:underline"
            },
            width: {
                auto: "",
                full: "w-full"
            }
        },
        defaultVariants: {
            tone: "primary",
            width: "auto"
        }
    }
)

type ButtonProps = Omit<ButtonPrimitive.Props, "className"> &
    VariantProps<typeof buttonVariants> & { className?: string }

/** The one button. Every tap target is at least 44px tall. */
function Button({ className, tone, width, ...props }: ButtonProps) {
    return (
        <ButtonPrimitive
            data-slot="button"
            className={cn(buttonVariants({ tone, width }), className)}
            {...props}
        />
    )
}

export { Button, buttonVariants }
