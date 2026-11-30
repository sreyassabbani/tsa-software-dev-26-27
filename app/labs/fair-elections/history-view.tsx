import { RuleReveal } from "@/components/stage/rule-evidence"
import { RuleSteps } from "@/components/stage/rule-playback"
import { Button } from "@/components/ui/button"
import { createInvention, families } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import {
    approvalExcerpt,
    bordaExcerpt,
    condorcetExcerpt,
    coombs,
    wareExcerpt
} from "@/labs/fair-elections/history"
import { CardHeading } from "./compose-rule"
import { history, playback } from "./script"
import type { Authored } from "./trail"

const sources = {
    borda: bordaExcerpt,
    plurality: bordaExcerpt,
    irv: wareExcerpt,
    condorcet: condorcetExcerpt,
    approval: approvalExcerpt,
    coombs,
    custom: bordaExcerpt
}

export function HistoryReveal({
    rule,
    writing,
    onContinue
}: Authored & { onContinue?: () => void }) {
    const invention = createInvention(rule)
    const family = families.find((candidate) => candidate.matches(invention))?.id ?? "custom"
    const source = sources[family]
    const quote = "quote" in source ? source.quote : undefined
    return (
        <>
            <CardHeading>
                {family === "custom" || family === "plurality" || family === "approval"
                    ? history.related
                    : history.opening}
            </CardHeading>
            <RuleReveal
                yours={
                    <div className="h-full rounded-tile bg-you-soft p-3">
                        <h3 className="mb-2 text-you-edge">{history.you}</h3>
                        {writing.way === "words" && writing.text ? (
                            <blockquote className="whitespace-pre-line">
                                <q>{writing.text}</q>
                            </blockquote>
                        ) : (
                            <RuleSteps steps={playback.steps(rule, dinner)} />
                        )}
                    </div>
                }
                theirs={
                    <div className="h-full rounded-tile bg-gold-soft p-3">
                        <h3 className="editorial-sub mb-2">{history.by(source.by, source.year)}</h3>
                        {quote ? (
                            <blockquote>
                                <q>{quote}</q>
                            </blockquote>
                        ) : null}
                        <a
                            href={source.source}
                            className="inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4"
                        >
                            {source === bordaExcerpt ? history.translation : history.source}
                        </a>
                    </div>
                }
            />
            <p className="max-w-prose">{history.connections[family]}</p>
            {onContinue ? (
                <Button className="justify-self-start" onClick={onContinue}>
                    {history.realLife}
                </Button>
            ) : null}
        </>
    )
}
