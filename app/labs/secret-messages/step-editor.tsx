import { useState } from "react"
import { Button } from "@/components/ui/button"
import { alphabet } from "@/labs/secret-messages/cipher"
import { cn } from "@/lib/utils"
import type { DraftStep } from "./draft"
import { nextUnusedPad } from "./pad-history"

type Props<S extends DraftStep> = {
    step: S
    onChange: (step: S) => void
    usedPadKeys?: readonly string[]
    messageLength?: number
}

/** The settings for one step of the learner's cipher, sized for a thumb. */
export function StepEditor({ step, onChange, usedPadKeys = [], messageLength }: Props<DraftStep>) {
    switch (step.kind) {
        case "shift":
            return <ShiftEditor step={step} onChange={onChange} />
        case "substitution":
            return <SwapEditor step={step} onChange={onChange} />
        case "repeating-key":
        case "autokey":
            return <KeywordEditor step={step} onChange={onChange} />
        case "one-time-pad":
            return (
                <PadEditor
                    step={step}
                    onChange={onChange}
                    usedPadKeys={usedPadKeys}
                    messageLength={messageLength}
                />
            )
    }
}

function ShiftEditor({ step, onChange }: Props<Extract<DraftStep, { kind: "shift" }>>) {
    const by = ((step.by % 26) + 26) % 26
    return (
        <div className="flex items-center gap-3">
            <Button
                tone="quiet"
                aria-label="Shift one less"
                onClick={() => onChange({ ...step, by: by - 1 })}
            >
                −
            </Button>
            <p className="font-mono text-lg tabular-nums">
                A→{alphabet[by]} <span className="text-ink-soft text-sm">({by})</span>
            </p>
            <Button
                tone="quiet"
                aria-label="Shift one more"
                onClick={() => onChange({ ...step, by: by + 1 })}
            >
                +
            </Button>
        </div>
    )
}

/** Tap a letter, then the letter it should trade places with. Tap a paired letter to undo. */
function SwapEditor({ step, onChange }: Props<Extract<DraftStep, { kind: "substitution" }>>) {
    const [picked, setPicked] = useState<string>()
    const partner = (letter: string) => {
        const pair = step.pairs.find((p) => p.includes(letter))
        return pair && (pair[0] === letter ? pair[1] : pair[0])
    }
    const tap = (letter: string) => {
        if (partner(letter)) {
            onChange({ ...step, pairs: step.pairs.filter((p) => !p.includes(letter)) })
        } else if (picked === undefined) {
            setPicked(letter)
        } else if (picked === letter) {
            setPicked(undefined)
        } else {
            onChange({ ...step, pairs: [...step.pairs, [picked, letter]] })
            setPicked(undefined)
        }
    }
    return (
        <div>
            <div className="grid grid-cols-7 gap-1.5">
                {[...alphabet].map((letter) => {
                    const other = partner(letter)
                    return (
                        <button
                            key={letter}
                            type="button"
                            onClick={() => tap(letter)}
                            aria-pressed={picked === letter || other !== undefined}
                            aria-label={other ? `${letter}, swapped with ${other}` : letter}
                            className={cn(
                                "flex min-h-11 flex-col items-center justify-center rounded-tile border font-mono outline-none focus-visible:ring-2 focus-visible:ring-accent",
                                picked === letter
                                    ? "border-accent bg-accent text-paper"
                                    : other
                                      ? "border-accent bg-accent-soft"
                                      : "border-rule"
                            )}
                        >
                            <span className="text-base leading-none">{letter}</span>
                            {other ? (
                                <span className="text-[10px] text-accent leading-none">
                                    ↔{other}
                                </span>
                            ) : null}
                        </button>
                    )
                })}
            </div>
            <p className="mt-2 text-ink-soft text-sm">
                {picked
                    ? `Now tap the letter ${picked} trades places with.`
                    : step.pairs.length === 0
                      ? "Tap two letters to swap them everywhere."
                      : `${step.pairs.length} ${step.pairs.length === 1 ? "pair" : "pairs"} swapped.`}
            </p>
        </div>
    )
}

function KeywordEditor({
    step,
    onChange
}: Props<Extract<DraftStep, { kind: "repeating-key" | "autokey" }>>) {
    return (
        <label className="block">
            <span className="sr-only">Keyword</span>
            <input
                value={step.keyword}
                onChange={(event) =>
                    onChange({
                        ...step,
                        keyword: event.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase()
                    })
                }
                placeholder="KEYWORD"
                maxLength={24}
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                className="min-h-11 w-full rounded-tile border border-rule bg-paper px-3 font-mono text-lg tracking-widest outline-none placeholder:text-ink-soft/50 focus:border-accent"
            />
        </label>
    )
}

function PadEditor({
    step,
    onChange,
    usedPadKeys = [],
    messageLength
}: Props<Extract<DraftStep, { kind: "one-time-pad" }>>) {
    const lastUsed = usedPadKeys.at(-1)
    const reused = usedPadKeys.includes(step.key)
    const targetLength = messageLength ?? step.key.length
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 text-sm">
                    <span className="block truncate font-mono">{step.key.slice(0, 18)}…</span>
                    <span className="text-ink-soft">
                        {reused
                            ? "Already sent once"
                            : `${step.key.length} random letters, made on this phone`}
                    </span>
                </p>
                <Button
                    tone="quiet"
                    onClick={() =>
                        onChange({ ...step, key: nextUnusedPad(targetLength, usedPadKeys) })
                    }
                >
                    New pad
                </Button>
            </div>
            {lastUsed && !reused ? (
                <Button
                    tone="bare"
                    className="self-start px-0 text-sm"
                    onClick={() => onChange({ ...step, key: lastUsed })}
                >
                    Reuse last pad
                </Button>
            ) : null}
        </div>
    )
}
