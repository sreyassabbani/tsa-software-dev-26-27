import { createFileRoute, Link } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { Kicker, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    MIXED_CHALLENGES,
    scoreMixedRun,
    TOOL_OPTIONS,
    type ToolChoice
} from "@/labs/mixed-challenges/challenges"

export const Route = createFileRoute("/mix")({ component: MixedChallenges })

function MixedChallenges() {
    const [index, setIndex] = useState(0)
    const [answers, setAnswers] = useState<Record<string, ToolChoice>>({})
    const [done, setDone] = useState(false)

    const current = MIXED_CHALLENGES[index]
    const picked = current ? answers[current.id] : undefined
    const score = scoreMixedRun(answers)

    // Keyboard shortcuts: 1-5 select an option; Enter advances after answering.
    useEffect(() => {
        if (done || !current) return
        const onKey = (event: KeyboardEvent) => {
            if (picked === undefined) {
                const slot = Number(event.key)
                if (slot >= 1 && slot <= TOOL_OPTIONS.length) {
                    const chosen = TOOL_OPTIONS[slot - 1]
                    if (chosen) {
                        setAnswers((prev) => ({ ...prev, [current.id]: chosen.id }))
                    }
                }
            } else if (event.key === "Enter") {
                if (index + 1 >= MIXED_CHALLENGES.length) setDone(true)
                else setIndex((n) => n + 1)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [done, current, picked, index])

    const topNav = (
        <div className="flex items-center justify-between text-sm">
            <Link to="/" className="text-ink-soft underline underline-offset-4">
                ← Home
            </Link>
            <span className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                {done ? "Summary" : `${index + 1} of ${MIXED_CHALLENGES.length}`}
            </span>
        </div>
    )

    if (done || !current) {
        return (
            <Screen
                top={topNav}
                dock={
                    <div className="flex flex-col gap-2">
                        <Button
                            width="full"
                            onClick={() => {
                                setAnswers({})
                                setIndex(0)
                                setDone(false)
                            }}
                        >
                            Try again
                        </Button>
                        <Link
                            to="/toolkit"
                            className="inline-flex min-h-11 items-center justify-center text-ink-soft text-sm underline underline-offset-4"
                        >
                            Open Toolkit
                        </Link>
                    </div>
                }
            >
                <Kicker>Choosing the right tool</Kicker>
                <h1 className="mt-2 font-semibold text-[30px] leading-tight">
                    {score.correct} of {score.total} right
                </h1>
                <p className="mt-2 text-ink-soft text-[16px] leading-snug">
                    Knowing how a tool works is only half the skill. The other half is noticing
                    which situation calls for it — and when none of them fits.
                </p>

                <ul className="mt-5 flex flex-col gap-2">
                    {MIXED_CHALLENGES.map((item) => {
                        const ok = answers[item.id] === item.correct
                        return (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-2 rounded-tile border border-rule px-3 py-2.5 text-sm"
                            >
                                <span>{item.title}</span>
                                <span
                                    className={`font-mono text-xs ${ok ? "text-pass" : "text-fail"}`}
                                >
                                    {ok ? "✓ matched" : "✗ missed"}
                                </span>
                            </li>
                        )
                    })}
                </ul>
            </Screen>
        )
    }

    const isRight = picked === current.correct

    return (
        <Screen
            top={topNav}
            dock={
                picked ? (
                    <Button
                        width="full"
                        onClick={() => {
                            if (index + 1 >= MIXED_CHALLENGES.length) setDone(true)
                            else setIndex((n) => n + 1)
                        }}
                    >
                        {index + 1 >= MIXED_CHALLENGES.length ? "See results" : "Next problem"}
                    </Button>
                ) : null
            }
        >
            <section className="mt-2">
                <Kicker>No lab named · pick the tool</Kicker>
                <h1 className="mt-2 font-semibold text-[26px] leading-tight">{current.title}</h1>
                <p className="mt-3 text-[17px] leading-snug">{current.scenario}</p>
            </section>

            <div className="mt-6 flex flex-col gap-2">
                {TOOL_OPTIONS.map((option, optIdx) => {
                    const selected = picked === option.id
                    const showCorrect = picked !== undefined && option.id === current.correct
                    return (
                        <button
                            key={option.id}
                            type="button"
                            disabled={picked !== undefined}
                            onClick={() => setAnswers({ ...answers, [current.id]: option.id })}
                            className={`flex min-h-11 items-start justify-between gap-3 rounded-tile border px-4 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                                showCorrect
                                    ? "border-pass bg-paper-deep"
                                    : selected
                                      ? "border-fail bg-paper-deep"
                                      : "border-rule bg-paper hover:bg-paper-deep"
                            }`}
                        >
                            <span>
                                <span className="block font-medium text-[15px]">
                                    {showCorrect ? "✓ " : selected && !isRight ? "✗ " : ""}
                                    {option.label}
                                </span>
                                <span className="block text-ink-soft text-xs">{option.hint}</span>
                            </span>
                            <kbd className="hidden rounded border border-rule px-1.5 py-0.5 font-mono text-[11px] text-ink-soft sm:inline-block">
                                {optIdx + 1}
                            </kbd>
                        </button>
                    )
                })}
            </div>

            {picked ? (
                <div
                    className={`mt-5 rounded-tile border p-4 text-sm ${
                        isRight ? "border-pass/40" : "border-fail/40"
                    }`}
                >
                    <p
                        className={`font-mono text-xs uppercase tracking-wider ${
                            isRight ? "text-pass" : "text-fail"
                        }`}
                    >
                        {isRight ? "✓ Good call" : "✗ Different fit"}
                    </p>
                    <p className="mt-2 leading-snug">{current.whyRight}</p>
                    {!isRight ? (
                        <p className="mt-2 text-ink-soft leading-snug">{current.whyOtherFails}</p>
                    ) : null}
                </div>
            ) : null}
        </Screen>
    )
}
