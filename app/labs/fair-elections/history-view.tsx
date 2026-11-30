import { recordToolkitEntry } from "@/app/lib/progress"
import { RuleReveal } from "@/components/stage/rule-evidence"
import { RuleSteps } from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
import {
    createInvention,
    describeVotingRule,
    families,
    type VotingRule
} from "@/labs/fair-elections"
import { type Check, runChecks } from "@/labs/fair-elections/checks"
import { dinner } from "@/labs/fair-elections/dinner"
import {
    approvalExcerpt,
    bordaExcerpt,
    condorcetExcerpt,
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
        summary: describeVotingRule(rule, dinner).join(" "),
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
                            <RuleSteps steps={describeVotingRule(rule, dinner)} />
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
