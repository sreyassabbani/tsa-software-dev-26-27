import { Button } from "@/components/ui/button"

type Props = { readonly number: number; readonly onConfirm: () => void } & (
    | { readonly caption: string; readonly selected?: never }
    | { readonly caption?: never; readonly selected: boolean }
)

/** The cipher labs leave the comparison on selection; voting keeps the selected card visible. */
export function ReadingConfirmation({ number, onConfirm, caption, selected }: Props) {
    return (
        <Button
            tone={selected ? "primary" : "quiet"}
            width={caption ? "full" : undefined}
            className={caption ? undefined : "mt-auto"}
            aria-label={caption ? `I meant way ${number}` : undefined}
            aria-pressed={selected}
            onClick={onConfirm}
        >
            {caption ?? `${selected ? "✓ " : ""}I meant reading ${number}`}
        </Button>
    )
}
