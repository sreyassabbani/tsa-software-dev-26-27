import { useState } from "react"
import { Button } from "@/components/ui/button"

export function Stepper({
    label,
    value,
    min,
    max,
    onChange
}: {
    label: string
    value: number
    min: number
    max: number
    onChange: (value: number) => void
}) {
    return (
        <fieldset>
            <legend className="mb-1 text-sm">{label}</legend>
            <div className="flex items-center gap-3">
                <Button
                    tone="quiet"
                    aria-label={`${label}: one less`}
                    disabled={value <= min}
                    onClick={() => onChange(value - 1)}
                >
                    −
                </Button>
                <output className="min-w-8 text-center font-mono text-lg tabular-nums">
                    {value}
                </output>
                <Button
                    tone="quiet"
                    aria-label={`${label}: one more`}
                    disabled={value >= max}
                    onClick={() => onChange(value + 1)}
                >
                    +
                </Button>
            </div>
        </fieldset>
    )
}

/** Letters only. While the box holds something the engine refuses, the old value stays in force. */
export function Word({
    label,
    value,
    maxLength,
    onChange
}: {
    label: string
    value: string
    maxLength: number
    onChange: (value: string) => string | undefined
}) {
    const [typed, setTyped] = useState<string>()
    return (
        <label className="block">
            <span className="mb-1 block text-sm">{label}</span>
            <input
                value={typed ?? value}
                onChange={(event) => {
                    const next = event.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase()
                    setTyped(onChange(next) ? next : undefined)
                }}
                maxLength={maxLength}
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                className="field font-mono tracking-wider"
            />
        </label>
    )
}
