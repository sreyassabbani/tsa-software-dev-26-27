/** The values inside one of the learner's own steps. */
import { ALL_WORDS, formatBits, type QrStep, qrLimits } from "@/labs/torn-qr"
import { toggle } from "./rule-edit"

const { min, max } = qrLimits.times
const timesChoices = Array.from({ length: max - min + 1 }, (_, i) => min + i)

function Toggle({
    pressed,
    onClick,
    children
}: {
    pressed: boolean
    onClick: () => void
    children: string
}) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            onClick={onClick}
            className={`min-h-11 min-w-11 rounded-tile border px-3 font-mono text-[length:var(--text-mono-data)] ${
                pressed
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-control text-ink-soft"
            }`}
        >
            {children}
        </button>
    )
}

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
    return (
        <fieldset>
            <legend className="mb-2 text-ink-soft text-[length:var(--text-mono-data)]">
                {legend}
            </legend>
            <div className="flex flex-wrap gap-2">{children}</div>
        </fieldset>
    )
}

export function StepFields({ step, onChange }: { step: QrStep; onChange: (step: QrStep) => void }) {
    switch (step.kind) {
        case "repeat":
        case "resend":
            return (
                <Group legend="How many times in all">
                    {timesChoices.map((times) => (
                        <Toggle
                            key={times}
                            pressed={step.times === times}
                            onClick={() => onChange({ ...step, times })}
                        >
                            {`${times}`}
                        </Toggle>
                    ))}
                </Group>
            )
        case "check-bit":
        case "count":
            return (
                <Group legend="Which of your bits it looks at">
                    {[0, 1, 2, 3].map((bit) => (
                        <Toggle
                            key={bit}
                            pressed={step.covers.includes(bit)}
                            onClick={() => onChange({ ...step, covers: toggle(step.covers, bit) })}
                        >
                            {`bit ${bit + 1}`}
                        </Toggle>
                    ))}
                </Group>
            )
        case "table-bit":
            return (
                <Group legend="Messages that make this bit a 1">
                    {ALL_WORDS.map(formatBits).map((message) => (
                        <Toggle
                            key={message}
                            pressed={step.ones.includes(message)}
                            onClick={() => onChange({ ...step, ones: toggle(step.ones, message) })}
                        >
                            {message}
                        </Toggle>
                    ))}
                </Group>
            )
    }
}
