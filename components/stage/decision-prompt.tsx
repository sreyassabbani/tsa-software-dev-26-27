import { useId, useState } from "react"
import { Button } from "@/components/ui/button"

export function RulePrompt({
    text,
    maxLength,
    onChange,
    onRead,
    onByHand,
    retry = false
}: {
    text: string
    maxLength: number
    onChange: (text: string) => void
    onRead: (text: string) => void
    onByHand: () => void
    retry?: boolean
}) {
    const id = useId()
    return (
        <form
            className="grid gap-3"
            onSubmit={(event) => {
                event.preventDefault()
                if (text.trim()) onRead(text.trim())
            }}
        >
            <label htmlFor={id} className="text-lg font-semibold">
                {retry ? "Edit your sentence" : "How would you decide?"}
                {retry ? null : (
                    <span className="block text-sm font-normal text-ink-soft">
                        Say it in your own words.
                    </span>
                )}
            </label>
            <textarea
                id={id}
                className="field min-h-24"
                value={text}
                maxLength={maxLength}
                onChange={(event) => onChange(event.target.value)}
            />
            <div className="flex flex-wrap items-center gap-x-2">
                <Button type="submit" disabled={!text.trim()}>
                    {retry ? "Try again" : "Read it back"}
                </Button>
                <Button tone="bare" onClick={onByHand}>
                    {retry ? "Work it out by hand" : "Work it out by hand instead"}
                </Button>
            </div>
        </form>
    )
}

export function DetailPrompt({
    question,
    maxLength,
    onAnswer,
    value,
    onChange,
    submitLabel = "Read it again"
}: {
    question: string
    maxLength: number
    onAnswer: (answer: string) => void
    value?: string
    onChange?: (value: string) => void
    submitLabel?: string
}) {
    const id = useId()
    const [local, setLocal] = useState("")
    const answer = value ?? local
    return (
        <form
            className="grid max-w-xl gap-3"
            onSubmit={(event) => {
                event.preventDefault()
                if (answer.trim()) onAnswer(answer.trim())
            }}
        >
            <label htmlFor={id} className="text-lg font-semibold">
                {question}
            </label>
            <input
                id={id}
                className="field"
                maxLength={maxLength}
                value={answer}
                onChange={(event) => (onChange ?? setLocal)(event.target.value)}
            />
            <Button type="submit" className="justify-self-start" disabled={!answer.trim()}>
                {submitLabel}
            </Button>
        </form>
    )
}
