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
        <div className="flex items-center justify-between border-rule border-b pb-3 text-sm">
            <Link
                to="/"
                className="inline-flex min-h-11 items-center text-ink-soft underline underline-offset-4 hover:text-ink"
            >
                ← Home
            </Link>
            <span className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                {done ? "Scorecard" : `${index + 1} of ${MIXED_CHALLENGES.length}`}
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
                            Run it again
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
                <h1 className="editorial-title mt-2">
                    {score.correct} of {score.total} matched.
                </h1>
                <p className="mt-2 text-ink-soft text-[16px] leading-snug">
                    No lab name was given. Spotting when a tool does not apply matters as much as
                    knowing how it works.
                </p>

                <ul className="index-list mt-6">
                    {MIXED_CHALLENGES.map((item) => {
                        const ok = answers[item.id] === item.correct
                        return (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-2 border-rule border-b py-3 text-sm"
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
                        {index + 1 >= MIXED_CHALLENGES.length ? "See scorecard" : "Next case"}
                    </Button>
                ) : null
            }
        >
            <section className="paper-slip mt-3">
                <Kicker>Case {index + 1} · no lab named</Kicker>
                <h1 className="editorial-sub mt-2">{current.title}</h1>
                <p className="mt-2.5 text-[16px] leading-relaxed">{current.scenario}</p>
            </section>

            <div className="mt-5">
                {TOOL_OPTIONS.map((option, optIdx) => {
                    const selected = picked === option.id
                    const showCorrect = picked !== undefined && option.id === current.correct
                    const state = showCorrect ? "pass" : selected ? "fail" : undefined
                    return (
                        <button
                            key={option.id}
                            type="button"
                            data-state={state}
                            disabled={picked !== undefined}
                            onClick={() =>
                                setAnswers((prev) => ({ ...prev, [current.id]: option.id }))
                            }
                            className="choice-row outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                            <span>
                                <span className="block font-medium text-[15px]">
                                    {showCorrect ? "✓ " : selected && !isRight ? "✗ " : ""}
                                    {option.label}
                                </span>
                                <span className="block text-ink-soft text-xs">{option.hint}</span>
                            </span>
                            <kbd className="hidden font-mono text-ink-soft text-xs sm:inline-block">
                                {optIdx + 1}
                            </kbd>
                        </button>
                    )
                })}
            </div>

            {picked ? (
                <div
                    className={`mt-5 border-l-2 pl-4 text-sm ${
                        isRight ? "border-pass" : "border-fail"
                    }`}
                >
                    <p
                        className={`font-mono text-xs uppercase tracking-wider ${
                            isRight ? "text-pass" : "text-fail"
                        }`}
                    >
                        {isRight ? "✓ Good call" : "✗ Different fit"}
                    </p>
                    <p className="mt-1.5 leading-snug">{current.whyRight}</p>
                    {!isRight ? (
                        <p className="mt-1.5 text-ink-soft leading-snug">{current.whyOtherFails}</p>
                    ) : null}
                </div>
            ) : null}
        </Screen>
    )
}
