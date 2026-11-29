/** The learner's own letter table: change what a letter becomes, or put it back. */
import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { RuleStep } from "@/labs/secret-messages"
import type { Change } from "./step-editor"

const input = "field text-center font-mono uppercase"

export function TableEditor({
    step,
    change
}: {
    step: Extract<RuleStep, { kind: "replace" }>
    change: Change
}) {
    const [from, setFrom] = useState("")
    const [to, setTo] = useState("")
    /** An empty or repeated entry is refused by the engine, which says why. */
    const set = (letter: string, becomes: string) => {
        const rest = step.table.filter((entry) => entry.from !== letter)
        return change({ ...step, table: [...rest, { from: letter, to: becomes }] })
    }
    return (
        <div className="letter-entry flex flex-col gap-2">
            <ul className="code-table pt-1">
                {step.table.map((entry) => (
                    <li key={entry.from} className="flex items-center gap-2 py-1">
                        <Entry
                            from={entry.from}
                            to={entry.to}
                            set={(becomes) => set(entry.from, becomes)}
                        />
                        <button
                            type="button"
                            aria-label={`Leave ${entry.from} as it is`}
                            className="min-h-[var(--control-min-height)] min-w-[var(--control-min-height)] text-ink-soft"
                            onClick={() =>
                                change({
                                    ...step,
                                    table: step.table.filter((other) => other !== entry)
                                })
                            }
                        >
                            ✕
                        </button>
                    </li>
                ))}
            </ul>
            <fieldset className="flex flex-wrap items-center gap-2 text-sm">
                <legend className="mb-1">Change another letter</legend>
                <input
                    aria-label="Letter to change"
                    value={from}
                    onChange={(event) =>
                        setFrom(event.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase())
                    }
                    maxLength={1}
                    className={input}
                />
                becomes
                <input
                    aria-label="What it becomes"
                    value={to}
                    onChange={(event) => setTo(event.target.value.trim().toUpperCase())}
                    maxLength={2}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className={input}
                />
                <Button
                    tone="quiet"
                    disabled={!from || !to}
                    onClick={() => {
                        if (set(from, to)) return
                        setFrom("")
                        setTo("")
                    }}
                >
                    Change it
                </Button>
            </fieldset>
        </div>
    )
}

/** Keeps what is typed while the engine refuses it, so the box never loses focus. */
function Entry({
    from,
    to,
    set
}: {
    from: string
    to: string
    set: (becomes: string) => string | undefined
}) {
    const [typed, setTyped] = useState<string>()
    return (
        <label className="flex items-center gap-2 text-sm">
            <span className="font-mono">{from}</span> becomes
            <input
                value={typed ?? to}
                onFocus={(event) => event.target.select()}
                onChange={(event) => {
                    const next = event.target.value.trim().toUpperCase()
                    setTyped(!next || set(next) ? next : undefined)
                }}
                maxLength={2}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className={input}
            />
        </label>
    )
}
