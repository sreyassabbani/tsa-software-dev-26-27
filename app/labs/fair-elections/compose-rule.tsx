import { useId } from "react"
import { maxSentence } from "@/app/translator/request"
import { BallotCards } from "@/components/stage/ballot-cards"
import { Snag, type SnagMood } from "@/components/stage/snag"
import { Button } from "@/components/ui/button"
import type { Draft, VotingRule } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { dinnerCards } from "./count-frames"
import { stepsResult } from "./invent"
import { change, editor, playback, problem, reading } from "./script"
import { StepEditor } from "./step-editor"
import type { Writing } from "./trail"
import { VotingSteps } from "./voting-steps"

export function CardHeading({
    children,
    mood,
    speaks = false
}: {
    children: string
    mood?: SnagMood
    speaks?: boolean
}) {
    const heading = (
        <h2
            data-card-heading
            tabIndex={-1}
            className={speaks ? "snag-bubble dinner-speech" : "dinner-card-heading"}
        >
            {children}
        </h2>
    )
    return mood ? (
        <div className="dinner-snag-heading">
            <Snag mood={mood} size={48} />
            {heading}
        </div>
    ) : (
        heading
    )
}

export function SentenceForm({
    text,
    onText,
    onRead,
    onHand,
    label,
    submit,
    handLabel
}: {
    text: string
    onText?: (value: string) => void
    onRead?: (value: string) => void
    onHand?: () => void
    label: string
    submit: string
    handLabel: string
}) {
    const id = useId()
    if (!onRead)
        return text ? (
            <blockquote className="whitespace-pre-line border-rule border-l-2 pl-3">
                <q>{text}</q>
            </blockquote>
        ) : null
    return (
        <form
            className="grid max-w-xl gap-3"
            onSubmit={(event) => {
                event.preventDefault()
                if (text.trim()) onRead(text.trim())
            }}
        >
            <label htmlFor={id} className="font-semibold">
                {label}
            </label>
            <textarea
                id={id}
                className="field min-h-24"
                value={text}
                maxLength={maxSentence}
                onChange={(event) => onText?.(event.target.value)}
            />
            <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={!text.trim()}>
                    {submit}
                </Button>
                {onHand ? (
                    <Button type="button" tone="bare" onClick={onHand}>
                        {handLabel}
                    </Button>
                ) : null}
            </div>
        </form>
    )
}

export function ComposeRule({
    kind,
    writing,
    hasGroup,
    onText,
    onDraft,
    onRead,
    onHand,
    onWords,
    onRun
}: {
    kind: "problem" | "editor" | "change"
    writing: Writing
    hasGroup: boolean
    onText?: (text: string) => void
    onDraft?: (draft: Draft) => void
    onRead?: (text: string) => void
    onHand?: () => void
    onWords?: () => void
    onRun?: (rule: VotingRule) => void
}) {
    const { draft, text, way } = writing
    const made = stepsResult(draft)
    const rule = made.kind === "valid" ? made.rule : undefined
    const byHand = way === "steps"
    return (
        <>
            {kind === "problem" ? (
                <>
                    <h1 data-card-heading tabIndex={-1} className="editorial-title">
                        {problem.title}
                    </h1>
                    <p className="max-w-prose">{problem.introduction}</p>
                    <BallotCards
                        compact
                        favoriteLabel={playback.favorite}
                        label={problem.ballots}
                        ballots={dinnerCards}
                    />
                </>
            ) : (
                <CardHeading>
                    {kind === "editor"
                        ? byHand
                            ? editor.opening
                            : editor.wordOpening
                        : byHand
                          ? change.steps
                          : hasGroup
                            ? change.opening
                            : change.beforeExample}
                </CardHeading>
            )}
            {byHand ? (
                <section aria-label={editor.heading} className="grid max-w-xl gap-3">
                    <h3 className="editorial-sub">{editor.heading}</h3>
                    {onDraft ? (
                        <StepEditor draft={draft} onChange={onDraft} />
                    ) : rule ? (
                        <VotingSteps rule={rule} election={dinner} />
                    ) : null}
                    {onRun ? (
                        <div className="flex flex-wrap gap-2">
                            <Button disabled={!rule} onClick={() => rule && onRun(rule)}>
                                {editor.submit}
                            </Button>
                            <Button tone="bare" onClick={onWords}>
                                {editor.words}
                            </Button>
                        </div>
                    ) : null}
                </section>
            ) : (
                <SentenceForm
                    text={text}
                    onText={onText}
                    onRead={onRead}
                    onHand={onHand}
                    label={kind === "problem" ? problem.prompt : reading.edit}
                    submit={kind === "problem" ? problem.submit : change.submit}
                    handLabel={problem.byHand}
                />
            )}
        </>
    )
}
