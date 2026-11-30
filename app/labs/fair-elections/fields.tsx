import { useId } from "react"
import { Button } from "@/components/ui/button"
import { placeName } from "@/labs/fair-elections"

/** A drop-down that starts empty, so nothing is chosen for the learner. */
export function Select<Value extends string>({
    label,
    value,
    options,
    onChange
}: {
    label: string
    value: Value | ""
    options: readonly (readonly [Value, string])[]
    onChange: (value: Value | "") => void
}) {
    const id = useId()
    return (
        <div className="flex flex-col gap-1">
            <label htmlFor={id} className="font-semibold text-(length:--text-mono-data)">
                {label}
            </label>
            <select
                id={id}
                className="field"
                value={value}
                onChange={(event) => onChange(event.target.value as Value | "")}
            >
                <option value="">Choose…</option>
                {options.map(([option, text]) => (
                    <option key={option} value={option}>
                        {text}
                    </option>
                ))}
            </select>
        </div>
    )
}

export function Places({
    points,
    onChange
}: {
    points: readonly string[]
    onChange: (points: readonly string[]) => void
}) {
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-semibold text-(length:--text-mono-data)">
                Points by choice
            </legend>
            <p className="text-sm text-ink-soft">
                Enter points for the choices you add. Any choice you leave out gets zero.
            </p>
            <div className="flex flex-wrap gap-2">
                {points.map((value, index) => (
                    <label
                        // biome-ignore lint/suspicious/noArrayIndexKey: a box is its place on the ballot
                        key={index}
                        className="flex w-24 flex-col gap-1 text-(length:--text-mono-data)"
                    >
                        {placeName(index)} choice
                        <input
                            className="field font-mono"
                            type="number"
                            inputMode="decimal"
                            min={0}
                            value={value}
                            onChange={(event) => onChange(points.with(index, event.target.value))}
                        />
                    </label>
                ))}
            </div>
            <div className="flex flex-wrap gap-2">
                <Button
                    tone="quiet"
                    disabled={points.length >= 8}
                    onClick={() => onChange([...points, ""])}
                >
                    Add points for {placeName(points.length)} choice
                </Button>
                <Button
                    tone="bare"
                    disabled={points.length <= 1}
                    onClick={() => onChange(points.slice(0, -1))}
                >
                    Remove last points box
                </Button>
            </div>
        </fieldset>
    )
}
