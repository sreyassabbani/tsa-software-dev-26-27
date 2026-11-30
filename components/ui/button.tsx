import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
    "inline-flex min-h-[var(--control-min-height)] select-none items-center justify-center gap-2 rounded-button px-[var(--pad-control-x)] py-[var(--pad-control-y)] text-center font-bold text-[length:var(--text-body)] leading-[var(--leading-body)] disabled:opacity-40",
    {
        variants: {
            tone: {
                primary: "tactile-button tactile-primary",
                snag: "tactile-button tactile-snag",
                quiet: "tactile-button tactile-quiet",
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
