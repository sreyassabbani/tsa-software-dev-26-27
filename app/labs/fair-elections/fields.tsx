import { useId } from "react"
import { Button } from "@/components/ui/button"
import { editor } from "./script"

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
                <option value="">{editor.choose}</option>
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
                {editor.points}
            </legend>
            <p className="text-sm text-ink-soft">{editor.pointsHelp}</p>
            <div className="flex flex-wrap gap-2">
                {points.map((value, index) => (
                    <label
                        // biome-ignore lint/suspicious/noArrayIndexKey: a box is its place on the ballot
                        key={index}
                        className="flex w-24 flex-col gap-1 text-(length:--text-mono-data)"
                    >
                        {editor.choice(index)}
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
                    {editor.addPoints(points.length)}
                </Button>
                <Button
                    tone="bare"
                    disabled={points.length <= 1}
                    onClick={() => onChange(points.slice(0, -1))}
                >
                    {editor.removePoints}
                </Button>
            </div>
        </fieldset>
    )
}
