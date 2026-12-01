import { ArrowRight, Lightbulb, ListOrdered } from "lucide-react"
import { useId } from "react"
import { maxSentence } from "@/app/translator/request"
import { Snag, SnagBubble, type SnagMood } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import type { Draft, VotingRule } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import { DinnerTable } from "./dinner-table"
import { stepsResult } from "./invent"
import { change, editor, problem, reading } from "./script"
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
    const heading = speaks ? (
        <SnagBubble as={TrailHeading} className="dinner-speech">
            {children}
        </SnagBubble>
    ) : (
        <TrailHeading>{children}</TrailHeading>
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
    onHint,
    prioritizeHand = false,
    label,
    submit,
    handLabel
}: {
    text: string
    onText?: (value: string) => void
    onRead?: (value: string) => void
    onHand?: () => void
    onHint?: () => void
    prioritizeHand?: boolean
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
    const hand = onHand ? (
        <Button type="button" tone={prioritizeHand ? undefined : "bare"} onClick={onHand}>
            <ListOrdered size={17} aria-hidden="true" />
            {handLabel}
        </Button>
    ) : null
    return (
        <form
            className="dinner-sentence"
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
                className="field"
                rows={2}
                value={text}
                maxLength={maxSentence}
                onChange={(event) => onText?.(event.target.value)}
            />
            <div className="dinner-sentence-actions">
                {prioritizeHand ? hand : null}
                <Button
                    type="submit"
                    tone={prioritizeHand ? "quiet" : undefined}
                    disabled={!text.trim()}
                >
                    {submit}
                    <ArrowRight size={17} aria-hidden="true" />
                </Button>
                {prioritizeHand ? null : hand}
                {onHint ? (
                    <Button type="button" tone="bare" onClick={onHint}>
                        <Lightbulb size={17} aria-hidden="true" />
                        {reading.askHint}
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
    onHint,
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
    onHint?: () => void
    onRun?: (rule: VotingRule) => void
}) {
    const { draft, text, way } = writing
    const made = stepsResult(draft)
    const rule = made.kind === "valid" ? made.rule : undefined
    const byHand = way === "steps"
    const opening = kind === "problem"
    const form = (
        <SentenceForm
            text={text}
            onText={onText}
            onRead={onRead}
            onHand={onHand}
            onHint={onHint}
            label={opening ? problem.prompt : reading.edit}
            submit={opening ? problem.submit : change.submit}
            handLabel={problem.byHand}
        />
    )
    return (
        <>
            {opening ? (
                <>
                    <header className="dinner-opening">
                        <h1 data-card-heading tabIndex={-1} className="editorial-title">
                            {problem.title}
                        </h1>
                        <p>{problem.introduction}</p>
                    </header>
                    <div className="dinner-setup">
                        <DinnerTable />
                        {!byHand ? form : null}
                    </div>
                </>
            ) : (
                <CardHeading>
                    {kind === "editor"
                        ? byHand
                            ? hasGroup
                                ? change.steps
                                : editor.opening
                            : editor.wordOpening
                        : byHand
                          ? change.steps
                          : hasGroup
                            ? change.opening
                            : change.beforeExample}
                </CardHeading>
            )}
            {kind === "change" && hasGroup ? <p>{change.rerun}</p> : null}
            {byHand ? (
                <section aria-label={editor.heading} className="grid max-w-xl gap-3">
                    {!opening && onDraft ? (
                        <details>
                            <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                                {editor.seeLists}
                            </summary>
                            <DinnerTable />
                        </details>
                    ) : null}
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
            ) : opening ? null : (
                form
            )}
        </>
    )
}
