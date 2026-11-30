import type { Dispatch, SetStateAction } from "react"
import { useTranslationRequest } from "@/app/labs/shared/use-translation-request"
import { translate } from "@/app/translator/client"
import { Button } from "@/components/ui/button"
import { type Invent, withResult, withText } from "./invent"
import { ReadingsView } from "./readings"
import { StepEditor } from "./step-editor"

type InputProps = { invent: Invent; onChange: Dispatch<SetStateAction<Invent>> }

export function WordsInput({ invent, onChange }: InputProps) {
    const { reading, cancel, run } = useTranslationRequest()
    const read = async () => {
        onChange((current) => ({ ...current, words: { kind: "reading" } }))
        const result = await run((signal) =>
            translate("fair-elections", invent.text.trim(), signal)
        )
        if (result) onChange((current) => withResult(current, result))
    }
    return (
        <div className="flex flex-col gap-3">
            <label htmlFor="rule-words" className="font-semibold">
                Your way to count, in your own words
            </label>
            <textarea
                id="rule-words"
                className="field min-h-28"
                maxLength={400}
                value={invent.text}
                onChange={(event) => {
                    cancel()
                    onChange((current) => withText(current, event.target.value))
                }}
            />
            <Button tone="quiet" disabled={invent.text.trim() === "" || reading} onClick={read}>
                Read my words
            </Button>
            <div aria-live="polite">
                <ReadingsView
                    words={invent.words}
                    onPick={(picked) =>
                        onChange((current) =>
                            current.words.kind === "readings"
                                ? { ...current, words: { ...current.words, picked } }
                                : current
                        )
                    }
                />
            </div>
            <Button
                tone="bare"
                onClick={() => {
                    cancel()
                    onChange((current) => ({
                        ...current,
                        way: "steps",
                        words: current.words.kind === "reading" ? { kind: "blank" } : current.words
                    }))
                }}
            >
                Enter the steps yourself
            </Button>
        </div>
    )
}

export function StepsInput({ invent, onChange }: InputProps) {
    return (
        <div className="flex flex-col gap-3">
            {invent.words.kind === "unavailable" ? (
                <output className="paper-slip block text-(length:--text-body)">
                    Reading a typed rule needs our translator, and it can’t be reached. Enter your
                    steps below.
                </output>
            ) : null}
            {invent.text ? (
                <p className="text-(length:--text-body)">
                    Your sentence: <q>{invent.text}</q>
                </p>
            ) : null}
            <StepEditor
                draft={invent.draft}
                onChange={(draft) => onChange((current) => ({ ...current, draft }))}
            />
            <Button
                tone="bare"
                onClick={() =>
                    onChange((current) => ({ ...current, way: "words", words: { kind: "blank" } }))
                }
            >
                Type it in words instead
            </Button>
        </div>
    )
}
