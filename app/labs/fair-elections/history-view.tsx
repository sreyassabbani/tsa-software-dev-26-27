import { useState } from "react"
import { recordToolkitEntry } from "@/app/lib/progress"
import { BallotCards } from "@/components/stage/ballot-cards"
import { RuleReveal, RuleTransfer } from "@/components/stage/rule-evidence"
import { RuleSteps } from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
import {
    createInvention,
    describeVotingRule,
    evaluateRule,
    families,
    type VotingRule
} from "@/labs/fair-elections"
import { type Check, runChecks } from "@/labs/fair-elections/checks"
import { CY_YOUNG_2016, cyYoung2016Writers } from "@/labs/fair-elections/cy-young-2016"
import {
    approvalExcerpt,
    bordaExcerpt,
    condorcetExcerpt,
    cyYoung2016Source,
    wareExcerpt
} from "@/labs/fair-elections/history"

const historyByFamily = {
    borda: {
        excerpt: bordaExcerpt,
        connection: "Your points work like the Borda count on these ballots."
    },
    plurality: {
        excerpt: bordaExcerpt,
        connection:
            "Counting just first choices is called plurality voting. Borda also gave the lower places weight."
    },
    irv: {
        excerpt: wareExcerpt,
        connection:
            "Dropping the lowest place and moving its votes forward is part of instant-runoff voting."
    },
    condorcet: {
        excerpt: condorcetExcerpt,
        connection: "Your one-on-one comparisons use the idea Condorcet described."
    },
    approval: {
        excerpt: approvalExcerpt,
        connection:
            "Your points count every choice above a cutoff. In approval voting, each voter decides how many choices to count."
    },
    coombs: {
        excerpt: wareExcerpt,
        connection:
            "Your rule drops the place with the most last choices. That’s part of Coombs’s method. Ware also studied what happens when you drop a choice and count again."
    },
    custom: {
        excerpt: bordaExcerpt,
        connection: "Borda used rankings to make a different way to count the same ballots."
    }
} as const

const matchedFamily = (rule: VotingRule) => {
    const invention = createInvention(rule)
    return families.find((family) => family.matches(invention))
}

export function saveToToolkit(rule: VotingRule, checks: readonly Check[]) {
    const family = matchedFamily(rule)
    const results = runChecks(rule, checks)
    recordToolkitEntry({
        id: `fair-elections:${family?.id ?? "custom"}`,
        labId: "fair-elections",
        labTitle: "Where should we eat?",
        summary: describeVotingRule(rule).join(" "),
        predecessor: family ? `${family.name} (${family.year})` : "Your own voting rule",
        status: results.length
            ? `${results.filter((result) => result.passed).length} of ${results.length} checks passed`
            : "No objection found"
    })
}

export function HistoryReveal({
    rule,
    text,
    onContinue
}: {
    rule: VotingRule
    text: string
    onContinue: () => void
}) {
    const family = matchedFamily(rule)
    const { excerpt, connection } = historyByFamily[family?.id ?? "custom"]
    return (
        <>
            <h1 className="editorial-title" tabIndex={-1}>
                People have tried this before
            </h1>
            <p className="max-w-prose">{connection}</p>
            <RuleReveal
                yours={
                    <>
                        <h2 className="mb-2 font-semibold">Your rule</h2>
                        {text ? (
                            <blockquote className="whitespace-pre-line text-ink-soft">
                                <q>{text}</q>
                            </blockquote>
                        ) : (
                            <RuleSteps steps={describeVotingRule(rule)} />
                        )}
                    </>
                }
                theirs={
                    <>
                        <h2 className="mb-2 font-semibold">
                            {excerpt.by} · {excerpt.year}
                        </h2>
                        <blockquote className="text-ink-soft">
                            <q>{excerpt.quote}</q>
                        </blockquote>
                        <a
                            className="mt-2 inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4"
                            href={excerpt.source}
                        >
                            {excerpt.label}
                        </a>
                    </>
                }
            />
            <Button className="justify-self-start" onClick={onContinue}>
                Try it on a real vote
            </Button>
        </>
    )
}

const publishedBallots = CY_YOUNG_2016.groups.map(({ ranking }, index) => ({
    label: cyYoung2016Writers[index] ?? `Ballot ${index + 1}`,
    choices: ranking
}))

export function Baseball({ rule, onAnswer }: { rule: VotingRule; onAnswer: () => void }) {
    const [answer, setAnswer] = useState<string>()
    const { winner } = evaluateRule(CY_YOUNG_2016, rule)
    const judge = (choice: string) => {
        setAnswer(choice)
        onAnswer()
    }
    return (
        <>
            <h1 className="editorial-title" tabIndex={-1}>
                Your rule, unchanged, on a real vote
            </h1>
            <p className="text-ink-soft">
                In 2016, baseball writers ranked pitchers for the American League Cy Young Award.
            </p>
            <RuleTransfer
                yours={
                    <>
                        <p className="text-sm text-ink-soft">Your rule picks</p>
                        <p className="editorial-sub mt-1">{winner}</p>
                    </>
                }
                official={
                    <>
                        <p className="text-sm text-ink-soft">Official winner</p>
                        <p className="editorial-sub mt-1">Rick Porcello</p>
                    </>
                }
            >
                {answer ? (
                    <div aria-live="polite" className="grid max-w-prose gap-2">
                        <p className="font-semibold">Your judgment: {answer.toLowerCase()}.</p>
                        <p>
                            The writers used the same idea as the dinner vote. They ranked choices
                            on each ballot, then counted them with a rule. They gave 7, 4, 3, 2, and
                            1 points to the five places. Porcello led on points. Justin Verlander
                            led on first choices.
                        </p>
                    </div>
                ) : (
                    <div>
                        <h2 className="font-semibold">Did your rule do better or worse here?</h2>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {["Better", "Worse", "About the same"].map((choice) => (
                                <Button key={choice} tone="quiet" onClick={() => judge(choice)}>
                                    {choice}
                                </Button>
                            ))}
                        </div>
                    </div>
                )}
            </RuleTransfer>
            <details className="border-rule border-t">
                <summary className="min-h-11 py-3 font-semibold">
                    See all {publishedBallots.length} ballots
                </summary>
                <BallotCards
                    label="Published ballots, first choice at the top"
                    ballots={publishedBallots}
                />
            </details>
            <a
                className="inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4"
                href={cyYoung2016Source.source}
            >
                {cyYoung2016Source.label}
            </a>
        </>
    )
}
