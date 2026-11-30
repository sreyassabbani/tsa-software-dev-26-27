import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslationRequest } from "@/app/labs/shared/use-translation-request"
import { type FairElectionsDraft, markLabCompleted } from "@/app/lib/progress"
import { translate } from "@/app/translator/client"
import { maxSentence } from "@/app/translator/request"
import { RulePrompt } from "@/components/stage/decision-prompt"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type DetailKey, emptyDraft, type VotingRule } from "@/labs/fair-elections"
import { checkFromObjection } from "@/labs/fair-elections/checks"
import { Baseball } from "./baseball"
import { ComposeRule } from "./compose-rule"
import { HistoryReveal, saveToToolkit } from "./history-view"
import { VotingObjection } from "./objections"
import { MissingDetail, ReadBack, Readings } from "./read-back"
import { readDraft } from "./read-draft"
import { draftFromDetail, phaseFor } from "./reading-state"
import type { CheckedRules } from "./saved-draft"
import { findObjection, restoreVotes, type SavedVote } from "./saved-votes"
import type { SessionPhase } from "./session"
import { useDinnerDraft } from "./use-dinner-draft"
import { VotingChecks } from "./voting-checks"

const messages = {
    offline:
        "Reading this sentence needs a connection. Try again when you’re online, or work it out by hand now.",
    "no-model": "Reading sentences is unavailable here. You can still work out your rule by hand.",
    timeout: "Reading this sentence took too long. Try again or work it out by hand.",
    error: "Reading this sentence didn’t work right now. Try again or work it out by hand.",
    "named-method": "We need the steps in your own words to count the votes.",
    unsupported: "We couldn’t turn this sentence into steps for counting these votes."
}

export function FairElectionsLab({ words, byHand }: { words?: string; byHand?: boolean }) {
    const { run, cancel } = useTranslationRequest()
    const [text, setText] = useState(words ?? "")
    const [draft, setDraft] = useState(emptyDraft)
    const [votes, setVotes] = useState<readonly SavedVote[]>([])
    const checks = votes.map(({ check }) => check)
    const [checked, setChecked] = useState<CheckedRules>()
    const [phase, setPhase] = useState<SessionPhase>(
        words ? { kind: "translating" } : { kind: byHand ? "hand" : "editing" }
    )
    const [authored, setAuthored] = useState<"words" | "steps">(byHand ? "steps" : "words")
    const section = useRef<HTMLElement>(null)

    const read = useCallback(
        async (sentence: string, detail?: DetailKey) => {
            setText(sentence)
            setAuthored("words")
            setPhase({ kind: "translating" })
            const result = await run((signal) => translate("fair-elections", sentence, signal))
            if (!result) return
            const next = phaseFor(result)
            setPhase(
                next.kind === "could-not-read" ? { ...next, draft: draftFromDetail(detail) } : next
            )
        },
        [run]
    )
    const restore = useCallback(
        (saved: FairElectionsDraft | null) => {
            const restored = readDraft(saved)
            if (!restored || (words && restored.saved.checked?.entryWords !== words)) {
                if (words) void read(words)
                return
            }
            const {
                invent: previous,
                saved: { checked, stage }
            } = restored
            setText(previous.text)
            setDraft(previous.draft)
            setAuthored(byHand ? "steps" : previous.way)
            if (checked && (!byHand || checked.entryWords === undefined)) {
                setChecked(checked)
                setVotes(restoreVotes(checked.voteRules ?? [checked.first]))
                if (stage === "revealing" || stage === "applying") {
                    setPhase({
                        kind: stage === "revealing" ? "reveal" : "baseball",
                        rule: checked.latest
                    })
                    return
                }
            }
            setPhase({ kind: byHand || previous.way === "steps" ? "hand" : "editing" })
        },
        [words, byHand, read]
    )
    useDinnerDraft(
        { way: authored, text, draft, words: { kind: "blank" } },
        phase.kind === "baseball"
            ? "applying"
            : phase.kind === "reveal"
              ? "revealing"
              : "inventing",
        checked && { ...checked, voteRules: votes.map(({ baseline }) => baseline) },
        restore
    )

    const screen = phase.kind === "judged" ? "objection" : phase.kind
    // biome-ignore lint/correctness/useExhaustiveDependencies: a new screen needs its own focus and scroll position
    useEffect(() => {
        const heading = section.current?.querySelector<HTMLElement>("h1")
        heading?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
    }, [screen])

    const edit = (kind: "editing" | "hand") => {
        cancel()
        setAuthored(kind === "hand" ? "steps" : "words")
        setPhase({ kind })
    }
    const openObjection = (rule: VotingRule) => {
        const objection = findObjection(rule, checks)
        if (!objection) return setPhase({ kind: "checks", rule })
        setVotes([...votes, { check: checkFromObjection(objection), baseline: rule }])
        setPhase({ kind: "objection", rule, objection })
    }
    const reveal = (rule: VotingRule) => {
        saveToToolkit(rule, checks)
        setPhase({ kind: "reveal", rule })
    }
    const confirm = (rule: VotingRule) => {
        setChecked((previous) => ({
            first: previous?.first ?? rule,
            latest: rule,
            entryWords: words ?? previous?.entryWords
        }))
        if (checks.length) setPhase({ kind: "checks", rule })
        else openObjection(rule)
    }

    const compose = (hand: boolean) => (
        <ComposeRule
            text={text}
            draft={draft}
            repair={checks.length > 0}
            byHand={hand}
            onText={setText}
            onDraft={setDraft}
            onRead={(value) => void read(value)}
            onHand={() => edit("hand")}
            onWords={() => edit("editing")}
            onRun={(rule) => {
                setAuthored("steps")
                setPhase({ kind: "read-back", rule })
            }}
        />
    )
    const change = () => edit(authored === "steps" ? "hand" : "editing")

    return (
        <Screen
            width="wide"
            className="dinner-lab"
            top={
                <LabTopBar
                    title={
                        phase.kind === "baseball" ? "2016 Cy Young vote" : "Where should we eat?"
                    }
                />
            }
        >
            <section ref={section} className="grid gap-5 [&_h1]:outline-none">
                {phase.kind === "editing" || phase.kind === "hand"
                    ? compose(phase.kind === "hand")
                    : null}
                {phase.kind === "translating" ? (
                    <ReadingHeading title="Reading your rule…" text={text} />
                ) : null}
                {phase.kind === "could-not-read" ? (
                    <div className="grid max-w-xl gap-4">
                        <ReadingHeading title="We couldn’t read your rule" />
                        <p>
                            {phase.reason === "unsupported" && phase.draft
                                ? "We could read the comparison. We couldn’t turn what happens next into steps for counting votes."
                                : messages[phase.reason]}
                        </p>
                        <RulePrompt
                            text={text}
                            maxLength={maxSentence}
                            onChange={setText}
                            onRead={(value) => void read(value)}
                            onByHand={() => {
                                if (phase.draft) setDraft(phase.draft)
                                edit("hand")
                            }}
                            retry
                        />
                    </div>
                ) : null}
                {phase.kind === "detail" ? (
                    <>
                        <ReadingHeading title="One detail is missing" text={text} />
                        <MissingDetail
                            detail={phase.detail}
                            text={text}
                            onAnswer={(answer) =>
                                void read(`${text.trim()}\n${answer}`, phase.detail)
                            }
                        />
                    </>
                ) : null}
                {phase.kind === "compare" ? (
                    <>
                        <ReadingHeading title="Which did you mean?" text={text} />
                        <Readings
                            rules={phase.rules}
                            onPick={(rule) => setPhase({ kind: "read-back", rule })}
                        />
                    </>
                ) : null}
                {phase.kind === "read-back" ? (
                    <>
                        <ReadingHeading
                            title="Here’s your rule as I read it"
                            text={authored === "words" ? text : ""}
                        />
                        <ReadBack
                            rule={phase.rule}
                            onEdit={change}
                            onConfirm={() => confirm(phase.rule)}
                        />
                    </>
                ) : null}
                {phase.kind === "objection" || phase.kind === "judged" ? (
                    <>
                        <ReadingHeading title="Would this still work?" />
                        <VotingObjection
                            rule={phase.rule}
                            objection={phase.objection}
                            judged={phase.kind === "judged"}
                            onJudge={() => setPhase({ ...phase, kind: "judged" })}
                        />
                        {phase.kind === "judged" ? (
                            <>
                                <VotingChecks rule={phase.rule} votes={votes} />
                                <div className="flex flex-wrap gap-2">
                                    <Button onClick={change}>Change my rule</Button>
                                    <Button tone="bare" onClick={() => reveal(phase.rule)}>
                                        See who tried a rule like yours
                                    </Button>
                                </div>
                            </>
                        ) : null}
                    </>
                ) : null}
                {phase.kind === "checks" ? (
                    <>
                        <ReadingHeading
                            title={
                                checks.length ? "How does your rule hold up?" : "No objection found"
                            }
                        />
                        {checks.length ? (
                            <VotingChecks rule={phase.rule} votes={votes} />
                        ) : (
                            <p>Your rule held up on the example votes we tried.</p>
                        )}
                        <div className="flex flex-wrap gap-2">
                            <Button onClick={() => reveal(phase.rule)}>
                                See who tried a rule like yours
                            </Button>
                            {findObjection(phase.rule, checks) ? (
                                <Button tone="quiet" onClick={() => openObjection(phase.rule)}>
                                    Try another group’s votes
                                </Button>
                            ) : null}
                            <Button tone="bare" onClick={change}>
                                Change my rule
                            </Button>
                        </div>
                    </>
                ) : null}
                {phase.kind === "reveal" ? (
                    <HistoryReveal
                        rule={phase.rule}
                        text={authored === "words" ? text : ""}
                        onContinue={() => setPhase({ kind: "baseball", rule: phase.rule })}
                    />
                ) : null}
                {phase.kind === "baseball" ? (
                    <Baseball
                        first={checked?.first ?? phase.rule}
                        rule={phase.rule}
                        onAnswer={() => markLabCompleted("fair-elections")}
                    />
                ) : null}
                {phase.kind === "translating" ||
                phase.kind === "detail" ||
                phase.kind === "compare" ? (
                    <div className="flex flex-wrap gap-2">
                        <Button tone="bare" onClick={() => edit("editing")}>
                            Change my words
                        </Button>
                        <Button tone="bare" onClick={() => edit("hand")}>
                            Work it out by hand instead
                        </Button>
                    </div>
                ) : null}
            </section>
        </Screen>
    )
}

function ReadingHeading({ title, text }: { title: string; text?: string }) {
    return (
        <div className="grid gap-3">
            <h1 className="editorial-title" tabIndex={-1}>
                {title}
            </h1>
            {text ? (
                <p className="max-w-prose whitespace-pre-line border-rule border-l-2 pl-3 text-ink-soft">
                    <q>{text}</q>
                </p>
            ) : null}
        </div>
    )
}
