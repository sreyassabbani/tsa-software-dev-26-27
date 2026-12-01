import { useId } from "react"
import { maxSentence } from "@/app/translator/request"
import { Snag, SnagBubble, type SnagMood } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import {
    createRankRule,
    describeRankRule,
    evaluateCase,
    type LinkWeight,
    type RankRule,
    webCaseFor
} from "@/labs/ranking-web"
import { editor, playback, problem, reading } from "./script"
import type { SearchWriting } from "./trail"
import { WebDiagram } from "./web-diagram"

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
        <SnagBubble as={TrailHeading} className="search-speech">
            {children}
        </SnagBubble>
    ) : (
        <TrailHeading>{children}</TrailHeading>
    )
    return mood ? (
        <div className="search-snag-heading">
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
    label,
    submit,
    handLabel
}: {
    text: string
    onText?: (value: string) => void
    onRead?: (value: string) => void
    onHand?: () => void
    onHint?: () => void
    label: string
    submit: string
    handLabel: string
}) {
    const id = useId()
    if (!onRead) {
        return text ? (
            <blockquote className="whitespace-pre-line border-rule border-l-2 pl-3">
                <q>{text}</q>
            </blockquote>
        ) : null
    }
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
            {text.length >= maxSentence - 60 ? (
                <p className="text-xs text-ink-soft" aria-live="polite">
                    {text.length} / {maxSentence} characters
                </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={!text.trim()}>
                    {submit}
                </Button>
                {onHint ? (
                    <Button type="button" tone="bare" onClick={onHint}>
                        {reading.askHint}
                    </Button>
                ) : null}
                {onHand ? (
                    <Button type="button" tone="bare" onClick={onHand}>
                        {handLabel}
                    </Button>
                ) : null}
            </div>
        </form>
    )
}

function StepEditor({
    writing,
    onUpdate,
    onRun
}: {
    writing: SearchWriting
    onUpdate?: (next: SearchWriting) => void
    onRun?: (rule: RankRule) => void
}) {
    const linkOptions: readonly { readonly value: LinkWeight; readonly label: string }[] = [
        { value: "each-link-one", label: editor.eachLinkOne },
        { value: "split-sender", label: editor.splitSender }
    ]
    const jumpOptions: readonly { readonly value: boolean; readonly label: string }[] = [
        { value: false, label: editor.followOnly },
        { value: true, label: editor.randomJump }
    ]
    const made =
        writing.linkWeight !== undefined &&
        (writing.linkWeight === "each-link-one" || writing.randomJump !== undefined)
            ? createRankRule({
                  linkWeight: writing.linkWeight,
                  randomJump: writing.randomJump ?? false
              })
            : undefined

    return (
        <div className="grid max-w-xl gap-4">
            <fieldset className="grid gap-2">
                <legend className="mb-1 font-semibold">{editor.linkQuestion}</legend>
                {linkOptions.map((option) => (
                    <Button
                        key={option.value}
                        tone="quiet"
                        width="full"
                        aria-pressed={writing.linkWeight === option.value}
                        className="justify-start text-left aria-pressed:border-[color:var(--color-you)] aria-pressed:bg-you-soft"
                        disabled={!onUpdate}
                        onClick={() => onUpdate?.({ ...writing, linkWeight: option.value })}
                    >
                        {option.label}
                    </Button>
                ))}
            </fieldset>

            {writing.linkWeight === "split-sender" ? (
                <fieldset className="grid gap-2">
                    <legend className="mb-1 font-semibold">{editor.jumpQuestion}</legend>
                    {jumpOptions.map((option) => (
                        <Button
                            key={String(option.value)}
                            tone="quiet"
                            width="full"
                            aria-pressed={writing.randomJump === option.value}
                            className="justify-start text-left aria-pressed:border-[color:var(--color-you)] aria-pressed:bg-you-soft"
                            disabled={!onUpdate}
                            onClick={() => onUpdate?.({ ...writing, randomJump: option.value })}
                        >
                            {option.label}
                        </Button>
                    ))}
                </fieldset>
            ) : null}

            {onRun ? (
                <div>
                    <Button
                        disabled={made?.kind !== "valid"}
                        onClick={() => made?.kind === "valid" && onRun(made.rule)}
                    >
                        {editor.run}
                    </Button>
                </div>
            ) : null}
        </div>
    )
}

export function ComposeMethod({
    kind,
    writing,
    onUpdate,
    onRead,
    onHand,
    onWords,
    onHint,
    onRun
}: {
    kind: "problem" | "editor" | "change"
    writing: SearchWriting
    onUpdate?: (next: SearchWriting) => void
    onRead?: (text: string) => void
    onHand?: () => void
    onWords?: () => void
    onHint?: () => void
    onRun?: (rule: RankRule) => void
}) {
    const sample = webCaseFor("sample")
    if (kind === "problem") {
        return (
            <>
                <CardHeading>{problem.introduction}</CardHeading>
                <WebDiagram graph={sample.graph} positions={sample.positions} showChips={false} />
                <fieldset className="grid max-w-xl gap-2">
                    <legend className="mb-1 font-semibold">{problem.gutAsk}</legend>
                    <div className="flex flex-wrap gap-2">
                        {sample.graph.pages.map((page) => (
                            <Button
                                key={page}
                                tone="quiet"
                                aria-pressed={writing.gutPick === page}
                                disabled={!onUpdate}
                                className="aria-pressed:border-[color:var(--color-you)] aria-pressed:bg-you-soft"
                                onClick={() => onUpdate?.({ ...writing, gutPick: page })}
                            >
                                {page}
                            </Button>
                        ))}
                    </div>
                    {writing.gutPick ? (
                        <p className="text-sm text-ink-soft" aria-live="polite">
                            {problem.gutAck(writing.gutPick)}
                        </p>
                    ) : null}
                </fieldset>
                <SentenceForm
                    text={writing.text}
                    onText={onUpdate && ((text) => onUpdate({ ...writing, text }))}
                    onRead={onRead}
                    onHand={onHand}
                    onHint={onHint}
                    label={problem.prompt}
                    submit={problem.submit}
                    handLabel={problem.byHand}
                />
            </>
        )
    }

    if (writing.way === "steps") {
        return (
            <>
                <CardHeading>
                    {kind === "change" ? editor.changeHeading : editor.heading}
                </CardHeading>
                <StepEditor writing={writing} onUpdate={onUpdate} onRun={onRun} />
                {onWords ? (
                    <Button tone="bare" className="justify-self-start" onClick={onWords}>
                        {editor.backToWords}
                    </Button>
                ) : null}
            </>
        )
    }

    return (
        <>
            <CardHeading>{editor.changeHeading}</CardHeading>
            <SentenceForm
                text={writing.text}
                onText={onUpdate && ((text) => onUpdate({ ...writing, text }))}
                onRead={onRead}
                onHand={onHand}
                onHint={onHint}
                label={problem.label}
                submit={problem.submit}
                handLabel={problem.byHand}
            />
        </>
    )
}

export function ReadBackView({
    writing,
    rule,
    onConfirm,
    onChange
}: {
    writing: SearchWriting
    rule: RankRule
    onConfirm?: () => void
    onChange?: () => void
}) {
    const sample = webCaseFor("sample")
    const outcome = evaluateCase(sample, rule)
    const steps = describeRankRule(rule)
    const finalScores = outcome.frames.at(-1)?.scores ?? []
    const topScore = finalScores[0]?.score ?? 0
    const tied = finalScores
        .filter((item) => Math.abs(item.score - topScore) < 1e-6)
        .map((item) => item.page)

    return (
        <>
            <CardHeading>
                {writing.way === "steps" ? playback.byHand : playback.opening}
            </CardHeading>
            {writing.way === "words" && writing.text ? (
                <blockquote className="border-rule border-l-2 pl-3 text-ink-soft">
                    <q>{writing.text}</q>
                </blockquote>
            ) : null}
            <ol className="grid gap-1 text-sm">
                {steps.map((line) => (
                    <li key={line}>{line}</li>
                ))}
            </ol>
            <WebDiagram
                graph={sample.graph}
                positions={sample.positions}
                frames={outcome.frames}
                linkWeight={rule.linkWeight}
                animate={Boolean(onConfirm)}
            />
            {writing.gutPick ? (
                <p className="text-sm text-ink-soft">
                    {playback.gutFollow(writing.gutPick, outcome.winner)}
                </p>
            ) : null}
            {tied.length > 1 ? (
                <p className="text-sm text-ink-soft">{playback.tieNote(tied)}</p>
            ) : null}
            {onConfirm ? (
                <div className="grid gap-2">
                    <h3 className="editorial-sub">{playback.ask}</h3>
                    <div className="flex flex-wrap gap-2">
                        <Button onClick={onConfirm}>{playback.confirm}</Button>
                        <Button tone="quiet" onClick={onChange}>
                            {playback.change}
                        </Button>
                    </div>
                </div>
            ) : null}
        </>
    )
}
