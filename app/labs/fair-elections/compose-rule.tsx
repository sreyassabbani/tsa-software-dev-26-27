import { maxSentence } from "@/app/translator/request"
import { BallotCards, VisibleProblem } from "@/components/stage/ballot-cards"
import { RulePrompt } from "@/components/stage/decision-prompt"
import { Button } from "@/components/ui/button"
import type { Draft, VotingRule } from "@/labs/fair-elections"
import { dinnerSampleLabel } from "@/labs/fair-elections/dinner"
import { dinnerCards } from "./count-frames"
import { stepsResult } from "./invent"
import { StepEditor } from "./step-editor"

export function ComposeRule({
    text,
    draft,
    repair,
    byHand,
    onText,
    onDraft,
    onRead,
    onHand,
    onWords,
    onRun
}: {
    text: string
    draft: Draft
    repair: boolean
    byHand: boolean
    onText: (text: string) => void
    onDraft: (draft: Draft) => void
    onRead: (text: string) => void
    onHand: () => void
    onWords: () => void
    onRun: (rule: VotingRule) => void
}) {
    const made = stepsResult(draft)
    const rule = made.kind === "valid" ? made.rule : undefined
    return (
        <>
            <VisibleProblem title={repair ? "Change your rule" : "Where should we eat?"}>
                <p className="mb-3 text-ink-soft">
                    Each friend listed the places from favorite to least favorite.
                </p>
                <BallotCards compact label={dinnerSampleLabel} ballots={dinnerCards} />
            </VisibleProblem>
            <div className="mt-6 w-full max-w-xl">
                {byHand ? (
                    <section aria-label="Your steps" className="grid gap-3">
                        <h2 className="editorial-sub">Write the steps</h2>
                        <StepEditor draft={draft} onChange={onDraft} />
                        <div className="flex flex-wrap gap-2">
                            <Button disabled={!rule} onClick={() => rule && onRun(rule)}>
                                Try these steps
                            </Button>
                            <Button tone="bare" onClick={onWords}>
                                Put it in words instead
                            </Button>
                        </div>
                    </section>
                ) : (
                    <RulePrompt
                        text={text}
                        maxLength={maxSentence}
                        onChange={onText}
                        onRead={onRead}
                        onByHand={onHand}
                    />
                )}
            </div>
        </>
    )
}
